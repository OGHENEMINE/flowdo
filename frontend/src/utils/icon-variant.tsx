import { type Icon, type IconProps } from 'iconsax-reactjs';

/**
 * Every weight Iconsax ships — Linear, Outline, Broken, Bold, Bulk, TwoTone.
 *
 * Taken from the library's own prop type rather than written out, so a typo is
 * a build error and a future weight needs no change here.
 */
export type IconWeight = NonNullable<IconProps['variant']>;

/**
 * Fixes an Iconsax icon to one weight.
 *
 * The weight is a prop, and a call site like ReusableCard only hands its icon a
 * `className` — deliberately, so the card stays agnostic about which icon
 * library it was given. Baking the weight in here keeps that boundary: the card
 * still just calls a component, and Lucide icons elsewhere are never handed a
 * `variant` prop they would forward to the DOM.
 *
 * Bold by default, since that is what a card or a tile wants; pass a weight for
 * anything else.
 *
 * Call this at module scope, not inside a render. It returns a new component
 * type each time, and a type created during render is a different type every
 * render — React would unmount and remount the icon on each pass. Somewhere the
 * weight has to change with state, render the Iconsax icon directly and pass
 * `variant` as the prop it already is; that is what the sidebar does.
 */
export const iconVariant =
  (Glyph: Icon, weight: IconWeight = 'Bold') =>
  ({ className }: { className?: string }) => (
    <Glyph className={className} variant={weight} />
  );
