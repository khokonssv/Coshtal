interface HeaderProps {
  onRequestQuoteClick: () => void;
}

export function Header({ onRequestQuoteClick }: HeaderProps) {
  return (
    <header className="border-b border-[#E7E4DC] bg-[#FAF9F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-8 px-5 py-4 sm:px-8">
        <a
          href="#top"
          className="font-display text-xl font-semibold tracking-tight text-[#1C1E1C] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] rounded-md"
        >
          Cohostal
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#575B56]"
        >
          <a
            href="#quote-form"
            className="hover:text-[#1C1E1C] transition-colors whitespace-nowrap shrink-0"
          >
            Quote Request
          </a>
          <a
            href="#stay-overview"
            className="hover:text-[#1C1E1C] transition-colors whitespace-nowrap shrink-0"
          >
            How It Works
          </a>
          <a
            href="#suites"
            className="hover:text-[#1C1E1C] transition-colors whitespace-nowrap shrink-0"
          >
            Suites
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onRequestQuoteClick}
            className="rounded-xl bg-[#1E4D3B] px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#163B2D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Request Quote
          </button>
        </div>
      </div>
    </header>
  );
}
