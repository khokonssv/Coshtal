import { createContext, useContext } from 'react';

interface IntroContextValue {
  /** True from initial mount until IntroSplash completes its exit glide and unmounts. */
  isIntroPlaying: boolean;
  /** True only while the intro holds the hero entrance before the cream backdrop begins fading out. */
  isHoldingHero: boolean;
  /** True when this page load started with the opening intro (used for coordinated hero rise timing). */
  introWasShown: boolean;
}

export const IntroContext = createContext<IntroContextValue>({
  isIntroPlaying: false,
  isHoldingHero: false,
  introWasShown: false,
});

export function useIntro(): IntroContextValue {
  return useContext(IntroContext);
}
