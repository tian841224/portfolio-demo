// 照片放在 public/salon/，相對路徑才能部署在子目錄
export const photo = (file: string) => `${import.meta.env.BASE_URL}salon/${file}`

export const eyebrow = 'text-center text-[clamp(24px,3vw,34px)] font-light tracking-[6px]'
