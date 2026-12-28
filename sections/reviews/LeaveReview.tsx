"use client";

import React, { useState, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";
import { useForm, SubmitHandler } from "react-hook-form";
import Cropper, { Area, Point } from "react-easy-crop";
import { motion, AnimatePresence, Variants } from "framer-motion";
import Button from "@/components/ui/Button";
import { SECTION_SUBHEADING_CLASSES } from "@/components/ui";

interface ReviewFormInputs {
  name: string;
  role: string;
  review: string;
}

const createReviewImageFileName = (originalName: string): string => {
  const fileExt = originalName.split(".").pop() || "jpg";
  return `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
};

const subscribeNoop = () => () => {};

export default function LeaveReview() {
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const [open, setOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const formRef = useRef<HTMLDivElement | null>(null);

  // Crop states
  const [cropModalOpen, setCropModalOpen] = useState<boolean>(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [croppedFile, setCroppedFile] = useState<File | null>(null);

  /* -------------------- React Hook Form -------------------- */
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReviewFormInputs>();

  /* -------------------- Mobile Focus Only -------------------- */
  const handleFocus = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    if (typeof window === "undefined" || window.innerWidth >= 768) return;

    const target = e.target;
    requestAnimationFrame(() => {
      setTimeout(() => {
        target.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 250);
    });
  };

  /* -------------------- Submit -------------------- */
  const onSubmit: SubmitHandler<ReviewFormInputs> = async (data) => {
    setLoading(true);

    let imageUrl: string | null = null;

    try {
      /* ---------- Upload Image if provided ---------- */
      if (croppedFile) {
        const fileName = createReviewImageFileName(croppedFile.name);

        const { error: uploadError } = await supabase.storage
          .from("review-images")
          .upload(fileName, croppedFile, {
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("review-images")
          .getPublicUrl(fileName);

        imageUrl = publicUrlData.publicUrl;
      }

      /* ---------- Insert Review ---------- */
      const { error } = await supabase.from("reviews").insert([
        {
          name: data.name.trim(),
          role: data.role.trim(),
          image_url: imageUrl,
          review: data.review.trim(),
        },
      ]);

      if (error) throw error;

      toast.success("Review submitted successfully");

      reset();

      // Reset image/crop states
      setCroppedFile(null);
      setImageSrc(null);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedAreaPixels(null);
      setCropModalOpen(false);

      // Clear file input if needed
      const fileInput = document.getElementById(
        "profile-image-upload",
      ) as HTMLInputElement | null;
      if (fileInput) fileInput.value = "";

      setOpen(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit review");
    } finally {
      setLoading(false);
    }
  };

  /* ------------------- Image selection handler ---------------------- */
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageSrc(reader.result);

        // Mobile browsers sometimes need a small delay
        setTimeout(() => {
          setCropModalOpen(true);
        }, 150);
      }
    };

    reader.readAsDataURL(file);
  };

  const onCropComplete = (_croppedArea: Area, croppedPixels: Area) => {
    setCroppedAreaPixels(croppedPixels);
  };

  const createImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => resolve(image);
      image.onerror = (err) => reject(err);
      image.src = url;
    });

  const getCroppedImg = async (
    src: string,
    pixelCrop: Area,
  ): Promise<File | null> => {
    const image = await createImage(src);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    if (!ctx) return null;

    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height,
    );

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          resolve(null);
          return;
        }
        const file = new File([blob], `review-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        resolve(file);
      }, "image/jpeg");
    });
  };

  const handleCropSave = async () => {
    if (!imageSrc || !croppedAreaPixels) return;

    const file = await getCroppedImg(imageSrc, croppedAreaPixels);
    if (file) {
      setCroppedFile(file);
    }

    setCropModalOpen(false);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
  };

  // Framer Motion Variants for Responsive Drawer Animation
  const getDrawerVariants = (): Variants => {
    if (typeof window !== "undefined" && window.innerWidth >= 768) {
      return {
        hidden: { x: "-100%", opacity: 0 },
        visible: {
          x: 0,
          opacity: 1,
          transition: { type: "spring", damping: 25, stiffness: 200 },
        },
        exit: { x: "-100%", opacity: 0, transition: { duration: 0.2 } },
      };
    }

    return {
      hidden: { y: "100%", opacity: 0 },
      visible: {
        y: 0,
        opacity: 1,
        transition: { type: "spring", damping: 25, stiffness: 200 },
      },
      exit: { y: "100%", opacity: 0, transition: { duration: 0.2 } },
    };
  };

  return (
    <>
      {/* Trigger Button */}
      <Button onClick={() => setOpen(true)} variant="outline" size="md">
        Leave a Review
      </Button>

      {/* Drawer Overlay & Content portaled onto document.body so no section stacking context traps it beneath Buddy */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.4, 0, 0.2, 1] }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[9995] bg-black/10 backdrop-blur-[3px] flex justify-start items-end md:items-stretch"
          >
            <motion.div
              variants={getDrawerVariants()}
              initial="hidden"
              animate="visible"
              exit="exit"
              ref={formRef}
              onClick={(e) => e.stopPropagation()}
              className="w-full md:w-[40vw] h-[85vh] md:h-full flex flex-col
              bg-[var(--bg-main)] border-t border-[var(--border-light)]
              shadow-[0_20px_60px_rgba(0,0,0,0.25)] overflow-y-auto rounded-t-4xl md:rounded-none"
            >
              {/* 4-color Google solid top border */}
              <div
                aria-hidden="true"
                className="grid h-[3px] w-full shrink-0 grid-cols-4"
              >
                <span className="bg-[var(--google-blue)]" />
                <span className="bg-[var(--google-red)]" />
                <span className="bg-[var(--google-yellow)]" />
                <span className="bg-[var(--google-green)]" />
              </div>

              {/* Header */}
              <div className="flex justify-between items-center px-6 md:px-8 pt-8 md:pt-6 pb-4">
                <div className="shrink-0">
                  <h2 className={SECTION_SUBHEADING_CLASSES}>
                    Share Your{" "}
                    <span className="text-[var(--google-green)]">
                      Experience
                    </span>
                  </h2>
                  <p className="mt-1 text-xs md:text-sm text-[var(--text-secondary)]">
                    Your feedback helps us grow and improve.
                  </p>
                </div>
              </div>

              {/* Form */}
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="px-6 md:px-8 py-4 grid grid-cols-1 gap-6 pb-12"
              >
                {/* Name */}
                <div>
                  <label className="block mb-2 text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    Name
                  </label>
                  <input
                    {...register("name", { required: "Name is required" })}
                    onFocus={handleFocus}
                    placeholder="Enter your name"
                    className="w-full border-b border-[var(--border-light)]
                    bg-transparent px-4 py-3 text-sm outline-none
                    focus:border-[var(--google-blue)]/60 transition-colors"
                  />
                  {errors.name && (
                    <p className="text-xs text-red-400 mt-1">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                {/* Image Upload */}
                <div>
                  <label
                    htmlFor="profile-image-upload"
                    className="cursor-pointer border border-dashed border-[var(--border-light)]
                    rounded-xl px-6 py-3 flex flex-col items-center justify-center
                    text-center bg-[var(--bg-secondary)]/40
                    hover:bg-[var(--bg-secondary)]/70
                    hover:border-[var(--google-blue)]/60
                    transition-all"
                  >
                    {croppedFile ? (
                      <p className="mt-1 text-sm text-[var(--google-blue)] font-medium">
                        {croppedFile.name}
                      </p>
                    ) : (
                      <p className="text-sm font-medium uppercase text-[var(--text-main)]">
                        Profile Photo
                      </p>
                    )}

                    <p className="mt-1 text-[11px] text-[var(--text-secondary)]/70">
                      Optional : This image will be displayed on the website
                    </p>

                    <input
                      id="profile-image-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Job Role */}
                <div>
                  <label className="block mb-1 text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    Job Role
                  </label>
                  <input
                    {...register("role", { required: "Role is required" })}
                    onFocus={handleFocus}
                    placeholder="Senior Software Developer"
                    className="w-full border-b border-[var(--border-light)]
                    bg-transparent px-4 py-3 text-sm outline-none focus:border-[var(--google-blue)]/60"
                  />
                  {errors.role && (
                    <p className="text-xs text-red-400 mt-1">
                      {errors.role.message}
                    </p>
                  )}
                </div>

                {/* Review */}
                <div>
                  <label className="block mb-1 text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    Review
                  </label>
                  <textarea
                    {...register("review", { required: "Review is required" })}
                    onFocus={handleFocus}
                    rows={4}
                    placeholder="Write your experience..."
                    className="w-full rounded-xl border border-[var(--border-light)]
                    bg-transparent px-4 py-3 text-sm resize-none outline-none focus:border-[var(--google-blue)]/60"
                  />
                  {errors.review && (
                    <p className="text-xs text-red-400 mt-1">
                      {errors.review.message}
                    </p>
                  )}
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="px-6 py-2.5 rounded-full text-sm
                    bg-[var(--bg-secondary)] border border-[var(--border-light)]"
                  >
                    Cancel
                  </button>

                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={loading}
                  >
                    {loading ? "Submitting..." : "Submit Review"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body,
        )}

      {/* Crop Modal */}
      {mounted &&
        cropModalOpen &&
        imageSrc &&
        createPortal(
        <div className="fixed inset-0 z-[9996] flex items-center justify-center bg-black/60 backdrop-blur-xl p-3 sm:p-4">
          <div
            className="relative w-full max-w-xl h-[80vh] sm:h-[85vh] md:h-auto
            flex flex-col overflow-hidden rounded-xl border border-white/10
            bg-[var(--bg-main)]/95 shadow-[0_30px_80px_rgba(0,0,0,0.45)]"
          >
            {/* 4-color Google solid top border */}
            <div
              aria-hidden="true"
              className="grid h-[3px] w-full shrink-0 grid-cols-4"
            >
              <span className="bg-[var(--google-blue)]" />
              <span className="bg-[var(--google-red)]" />
              <span className="bg-[var(--google-yellow)]" />
              <span className="bg-[var(--google-green)]" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 md:px-8 pt-5 sm:pt-6 md:pt-7 pb-4 sm:pb-5 border-b border-[var(--border-light)] shrink-0">
              <div>
                <h3 className="text-lg sm:text-xl font-instrument-serif text-[var(--google-blue)] tracking-[0.02em]">
                  Crop Profile Photo
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
                  Drag to reposition your image
                </p>
              </div>
            </div>

            {/* Crop Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 md:p-6 min-h-0">
              <div className="relative overflow-hidden w-full aspect-square rounded-lg border border-[var(--border-light)] bg-[var(--bg-main)]">
                <Cropper
                  image={imageSrc}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  cropShape="round"
                  showGrid={true}
                  zoomWithScroll
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                />
              </div>
              <p className="mt-4 text-center text-[10px] sm:text-xs tracking-wide text-[var(--text-secondary)] uppercase">
                Pinch or scroll to zoom • Drag to reposition
              </p>
            </div>

            {/* Footer */}
            <div className="shrink-0 mt-auto border-t border-[var(--border-light)] px-4 sm:px-6 py-4 sm:py-5 bg-[var(--bg-main)]">
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCropModalOpen(false)}
                  className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-full border border-[var(--border-light)] bg-[var(--bg-secondary)] text-sm transition-all hover:bg-[var(--bg-secondary)]/70"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleCropSave}
                  className="w-full sm:w-auto px-7 py-3 sm:py-2.5 rounded-full bg-[var(--google-blue)] text-white text-sm shadow-lg hover:opacity-90 transition-all"
                >
                  Save Photo
                </button>
              </div>
            </div>
          </div>
        </div>,
          document.body,
        )}
    </>
  );
}
