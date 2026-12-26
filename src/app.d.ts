// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		interface PageState {
			photoId?: string; // photo open in the viewer
			openedHere?: boolean; // opened from the grid, so closing goes back
		}
		// interface Platform {}
	}
}

export {};
