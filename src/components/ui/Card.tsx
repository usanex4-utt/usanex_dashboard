import { ReactNode, HTMLAttributes } from "react";

// 1. HTMLAttributes को एक्सटेंड किया ताकि onClick जैसी प्रॉप्स मिल सकें
interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

export function Card({
  children,
  className = "",
  interactive = false,
  ...rest // 2. बाकी सभी प्रॉप्स (जैसे onClick) यहाँ कलेक्ट होंगी
}: CardProps) {
  return (
    <div
      className={[
        "rounded-2xl bg-white shadow-card ring-1 ring-slate-200/70",
        interactive &&
          "transition-all duration-200 hover:shadow-card-hover hover:-translate-y-0.5",
        className,
      ].join(" ")}
      {...rest} // 3. प्रॉप्स को div में पास कर दिया
    >
      {children}
    </div>
  );
}