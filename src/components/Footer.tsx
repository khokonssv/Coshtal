import { Link } from '../context/RouterContext';

export function Footer() {
  return (
    <footer className="border-t border-[#E7E4DC] bg-[#FAF9F6]">
      <div className="mx-auto max-w-[1160px] px-4 pt-12 pb-[calc(5.75rem+env(safe-area-inset-bottom))] sm:px-8 sm:pt-14 md:pb-24 lg:pb-14">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
          <div className="md:col-span-6">
            <p className="font-display text-base font-semibold text-[#1C1E1C]">
              Cohostal | Furnished Stays Made Simple
            </p>
            <p className="mt-2 max-w-md text-sm text-[#525651] leading-relaxed">
              Medium-term furnished residences for business travelers, relocations, and extended stays
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-7 sm:gap-y-3 md:col-span-6 md:justify-end text-sm font-medium text-[#525651]"
          >
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center hover:text-[#1C1E1C] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] rounded whitespace-nowrap shrink-0"
            >
              Home
            </Link>
            <Link
              to="/listings"
              className="inline-flex min-h-[44px] items-center hover:text-[#1C1E1C] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] rounded whitespace-nowrap shrink-0"
            >
              Residences
            </Link>
            <Link
              to="/how-it-works"
              className="inline-flex min-h-[44px] items-center hover:text-[#1C1E1C] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] rounded whitespace-nowrap shrink-0"
            >
              How It Works
            </Link>
            <Link
              to="/quote"
              className="inline-flex min-h-[44px] items-center text-[#1E4D3B] hover:text-[#163B2D] hover:underline transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] rounded whitespace-nowrap shrink-0"
            >
              Request Quote
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
