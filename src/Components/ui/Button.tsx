import type { ButtonProps } from './interface';

function Button({
  children,
  callback,
  aria,
  type,
  myStyle,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      className={`${myStyle} rounded-full cursor-pointer transition-all motion-reduce:transition-none`}
      onClick={() => callback()}
      aria-label={aria}
      type={type}
    >
      {children}
    </button>
  );
}

export default Button;
