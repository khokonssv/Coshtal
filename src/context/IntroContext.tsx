import { createContext, useContext } from 'react';

interface IntroContextValue {
  /** True while the opening splash overlay is playing before the panel reveal starts. */
  isHoldingHero: boolean;
}

export const IntroContext = createContext<IntroContextValue>({
  isHoldingHero: false,
});

export function useIntro(): IntroContextValue {
  return useContext(IntroContext);
}
