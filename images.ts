/** Photography library (public/images). Admin > Services lets staff pick one per service. Images are illustrative (generated), not photographs of real staff. */
export const IMAGES = {
  "hero-stethoscope": { src: "/images/hero-stethoscope.jpg", w: 985, h: 860, label: "Doctor with stethoscope and patient", alt: "Healthcare professional examining a patient with a stethoscope in a modern laboratory" },
  checkup: { src: "/images/checkup.jpg", w: 984, h: 628, label: "Medical check-up", alt: "Doctor listening to a patient with a stethoscope during a check-up" },
  doctor: { src: "/images/doctor.jpg", w: 560, h: 628, label: "Doctor portrait", alt: "Doctor in a white coat with a stethoscope" },
  scientist: { src: "/images/scientist.jpg", w: 654, h: 502, label: "Scientist at microscope", alt: "Laboratory scientist in a lab coat, mask and gloves using a microscope" },
  microscope: { src: "/images/microscope.jpg", w: 364, h: 394, label: "Microscope", alt: "Laboratory microscope on a clean workbench" },
  "blood-sample": { src: "/images/blood-sample.jpg", w: 264, h: 394, label: "Blood sample tube", alt: "Gloved hand holding a blood sample tube" },
  centrifuge: { src: "/images/centrifuge.jpg", w: 482, h: 264, label: "Centrifuge", alt: "Laboratory centrifuge loaded with sample tubes" },
  "tube-rack": { src: "/images/tube-rack.jpg", w: 462, h: 264, label: "Sample tube rack", alt: "Rack of blood sample tubes in a laboratory" },
  "scientist-m": { src: "/images/scientist-m.jpg", w: 1200, h: 675, label: "Scientist at microscope (close-up)", alt: "Laboratory scientist in a mask and safety glasses looking through a microscope" },
  "scientist-f": { src: "/images/scientist-f.jpg", w: 1024, h: 768, label: "Scientist with blood sample", alt: "Laboratory scientist in a hair cap, mask and gloves holding up a blood sample tube" },
  "blood-tubes": { src: "/images/blood-tubes.jpg", w: 616, h: 655, label: "Blood collection tubes in rack", alt: "Gloved hand placing blood collection tubes in a rack" },
  "urine-sample": { src: "/images/urine-sample.jpg", w: 1000, h: 667, label: "Urine specimen container", alt: "Gloved hands handling a urine specimen container" },
} as const;
export type ImageKey = keyof typeof IMAGES;
export const IMAGE_KEYS = Object.keys(IMAGES) as ImageKey[];
