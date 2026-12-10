// Attributes Astro's JSX types do not know yet, declared here so the editor shows no problem where the
// site uses them, never cast away in a template. Types only: the build does not type-check, and this
// file emits nothing.
declare namespace astroHTML.JSX {
	interface AnchorHTMLAttributes {
		/**
		 * Interest invokers: the id of the element this link shows interest in, a `popover="hint"` that
		 * opens on hover or keyboard focus (home's star map). Browsers without them ignore it.
		 */
		interestfor?: string | undefined | null;
	}
}
