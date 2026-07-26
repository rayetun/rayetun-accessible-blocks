/**
 * Dynamic block — render.php builds the markup at request time, so save()
 * returns null. This lets the front-end HTML evolve without deprecations.
 */
export default function save() {
	return null;
}
