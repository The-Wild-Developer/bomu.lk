// package
import { type VariantProps, cva } from "class-variance-authority";

// lib
import { cn } from "@/lib/utils";

type ButtonVariantsProps = VariantProps<typeof buttonVariants>;

const buttonVariants = cva(
  "w-fit rounded-lg px-10 py-2 font-inter font-medium",
  {
    variants: {
      variant: {
        primary: "bg-[#141718] text-white",
        ghost:
          "border-2 border-transparent bg-white text-[#141718] transition-colors duration-100 ease-in hover:border-[#141718]",
      },
      fontSize: {
        xs: "text-xs",
        sm: "text-sm",
        base: "text-base",
        lg: "text-lg",
      },
      width: {
        full: "w-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      fontSize: "base",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
  ButtonVariantsProps {
  children: React.ReactNode;
  href?: string;
  target?: string;
  rel?: string;
}

const Button: React.FC<ButtonProps> = ({
  variant,
  fontSize,
  width,
  className,
  children,
  href,
  target,
  rel,
  ...props
}) => {
  const classes = cn(buttonVariants({ variant, fontSize, width, className }));

  if (href) {
    return (
      <a href={href} target={target} rel={rel} className={classes}>
        {children}
      </a>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
};

export default Button;
