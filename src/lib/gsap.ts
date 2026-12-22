import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(useGSAP, CustomEase, ScrollTrigger, SplitText);

// La misma curva que --ease-out en globals.css: toda la página se mueve igual.
CustomEase.create('out', '0.22, 1, 0.36, 1');
gsap.defaults({ ease: 'out', duration: 0.6 });

/**
 * Las escenas ligadas al scroll solo se arman para quien no pidió reducir el movimiento y si caben
 * en la ventana. Es lo contrario de la variante `still` de globals.css.
 */
export const MOTION_OK = '(prefers-reduced-motion: no-preference) and (min-height: 35rem)';
export const STILL = '(prefers-reduced-motion: reduce), (max-height: 34.99rem)';

export { gsap, ScrollTrigger, SplitText, useGSAP };
