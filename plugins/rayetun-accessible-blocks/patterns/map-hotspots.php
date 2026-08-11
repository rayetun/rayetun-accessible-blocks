<?php
/**
 * Title: Map with location hotspots
 * Slug: ableblocks/map-hotspots
 * Categories: ableblocks
 * Block Types: ableblocks/image-hotspot
 * Description: A stylised world map with numbered location pins — each a real button that opens a titled tooltip, plus a readable list of every location below.
 * Keywords: map, hotspot, locations, offices, pins, interactive
 * Viewport Width: 1200
 *
 * @package AbleBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<!-- wp:ableblocks/image-hotspot {"imageUrl":"<?php echo esc_url( ABLEBLOCKS_URL . 'assets/patterns/map.svg' ); ?>","imageAlt":"Stylised world map marking our four regional locations","align":"wide","showList":true,"listHeading":"Our locations","hotspots":[{"id":"loc-1","x":18.8,"y":45.7,"title":"Americas — Support hub","description":"24/5 customer support out of San Francisco.","markerStyle":"number"},{"id":"loc-2","x":48.8,"y":35.7,"title":"Europe — Head office","description":"Product and design, based in London.","markerStyle":"number"},{"id":"loc-3","x":77.5,"y":35.7,"title":"Asia — Sales team","description":"Regional sales and partnerships in Singapore.","markerStyle":"number"},{"id":"loc-4","x":82,"y":74.3,"title":"Oceania — Partners","description":"Reseller network across Australia and NZ.","markerStyle":"number"}]} /-->
