import { Loader2 } from 'lucide-react';

interface GoogleButtonProps {
  label: string;
  loadingLabel: string;
  loading: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export function GoogleButton({
  label,
  loadingLabel,
  loading,
  disabled = false,
  onClick,
}: GoogleButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading || disabled}
      className="w-full py-3 px-5 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 hover:border-white/35 text-sm font-medium text-white inline-flex items-center justify-center gap-3 transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin text-[#D4F53C]" aria-hidden="true" />
      ) : (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#EA4335"
            d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.5 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.8 9.1-9.2 0-.6-.1-1.1-.2-1.6H12z"
          />
          <path
            fill="#34A853"
            d="M3.6 7.3l3.2 2.3C7.7 7.4 9.7 6 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.5 14.6 2.5 12 2.5 8.3 2.5 5.1 4.6 3.6 7.3z"
          />
          <path
            fill="#FBBC05"
            d="M12 21.5c2.6 0 4.8-.9 6.4-2.3l-3-2.4c-.8.6-1.9 1.1-3.4 1.1-3.8 0-5.1-2.5-5.4-3.8l-3.2 2.5c1.5 2.9 4.7 4.9 8.6 4.9z"
          />
          <path
            fill="#4285F4"
            d="M21.1 12.3c0-.6-.1-1.1-.2-1.6H12v3.9h5.4c-.3 1.2-1 2.2-2 2.9l3 2.4c1.8-1.6 2.7-4.1 2.7-7.6z"
          />
        </svg>
      )}
      <span>{loading ? loadingLabel : label}</span>
    </button>
  );
}
