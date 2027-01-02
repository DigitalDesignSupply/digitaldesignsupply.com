'use strict';
// Production-only checkout. No customer ZIPs, credentials or payment data in git.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {Readable}=require('node:stream');
const {pipeline}=require('node:stream/promises');
const heycatch=require('./heycatch.cjs');
const definitions=require('./opening-definitions.cjs');
const ACCOUNT='acct_1UnC0ACHLflCsYNH';
const FLORAL_ARCHIVE_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA79g","filename":"Stagefold_Floral_Collection_Catalog.jpg","size":4170157});
const FLORAL_ARCHIVE_LISTING=Object.freeze({"id":"floral-archive","name":"The Floral Archive","era":"Mixed historical styles","category":"Wallpaper","material":"Pattern","price":9,"image":"/preview/floral-archive.jpg","desc":"24 small-scale floral wallpaper designs, from subdued botanical patterns to colorful chintz. Price $9.00 USD. Includes 24 × 120 inch panels, upscaled 300-DPI PNGs (7,200 × 36,000 px), simplified scalable vector SVGs, raster-backed SVGs, original artwork and horizontal repeat previews. Delivered in 12 ZIP volumes (approximately 1.06 GB total). Print proof recommended for close-view applications.","kind":"collection","members":[],"active":true});
const CHAIR_PREVIEW=Object.freeze({file:'id:PVbe0j3d8MEAAAAAAAA8jg',filename:'Amish_Shaker_Chair_Review.jpg',size:557052});
const CHAIR_LISTING=Object.freeze({"id":"amish-shaker-chair","name":"Amish Shaker Chair","era":"Shaker","category":"Furniture","room":"Dining","material":"Wood and rush","price":2.99,"image":"/preview/amish-shaker-chair-v2.jpg","desc":"A single 3D ladder-back chair with curved slats, turned posts and a woven rush seat. Open the native SketchUp (.skp) or Blender (.blend) model, or import FBX, COLLADA (.dae) or OBJ with its MTL file. The 18.8 MB ZIP also includes JPG and PNG textures and views, SketchUp Ruby scripts (.rb), JSON data and a TXT guide.","kind":"collection","members":[],"active":true});
const WINGBACK_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA81w","filename":"Burgundy_Wingback_Review.jpg","size":839080});
const WINGBACK_LISTING=Object.freeze({"id":"burgundy-wingback-chair","name":"Burgundy Rolling Wingback Chair","era":"Traditional","category":"Furniture","room":"Office","material":"Burgundy leather and wood","price":2.99,"image":"/preview/burgundy-wingback-chair.jpg","desc":"A detailed burgundy tufted rolling wingback chair for scenic design, visualization and drafting. The 41.1 MB ZIP includes native SketchUp (.skp), Blender (.blend), GLB, FBX, two COLLADA (.dae) models, OBJ and MTL; a DXF with front, rear, side and top views; transparent PNG views, seven material textures, Ruby helpers, JSON data and a TXT guide. Approximate original model dimensions: 29.2 × 29.0 × 46.4 inches.","kind":"collection","members":[],"active":true});
const CLUB_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9Xw","filename":"Cognac_Club_Chair_Reference.jpg","size":810278});
const SOFA_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9jQ","filename":"Cognac_Sofa_Reference.jpg","size":683231});
const SOFA_VIEWS_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9ig","filename":"Cognac_Sofa_Views.jpg","size":524772});
const SOFA_CAD_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9iA","filename":"Cognac_Sofa_CAD.jpg","size":373312});
const SOFA_LISTING=Object.freeze({"id":"cognac-leather-rolled-arm-sofa","name":"Cognac Leather Rolled-Arm Sofa","era":"Traditional","category":"Furniture","room":"Living Room","material":"Cognac leather, antique brass and dark walnut","price":2.99,"image":"/preview/cognac-sofa-reference.jpg","desc":"A seven-foot cognac leather couch with three cushions, a curved back, pleated rolled arms, brass nailheads and dark walnut feet. The matching Cognac Leather Rolled-Arm Club Chair is sold separately. Includes SketchUp, Blender, FBX, textured OBJ, four-view DXF, five transparent PNGs, STL and 3MF. Overall size 84″ W × 37″ D × 38″ H.","kind":"collection","members":[],"active":true});
const SECTIONAL_REFERENCE=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9ow","filename":"Stone_Gray_Cloud_Sectional_Reference.jpg","size":787771});
const SECTIONAL_VIEWS=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9og","filename":"Stone_Gray_Cloud_Sectional_Views.jpg","size":758990});
const SECTIONAL_CAD=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9pA","filename":"Stone_Gray_Cloud_Sectional_CAD.jpg","size":359601});
const SECTIONAL_LISTING=Object.freeze({"id":"stone-gray-cloud-sectional-with-ottoman","name":"Stone Gray Modular Sectional with Ottoman","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Stone gray chenille and black wood","price":2.99,"image":"/preview/stone-gray-cloud-sectional-reference.jpg","desc":"A six-seat modular sofa in stone gray chenille with a left return, pillow arms and a movable ottoman. Includes SketchUp, Blender, FBX, textured OBJ, a four-view DXF, nine transparent PNGs, STL and 3MF. Model size 132″ W × 103.2″ D × 42″ H.","kind":"collection","members":[],"active":true});
const TUFTED_REFERENCE=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9jg","filename":"Cognac_Tufted_Sofa_Reference.jpg","size":551325});
const TUFTED_VIEWS=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9jw","filename":"Cognac_Tufted_Sofa_Views.jpg","size":609174});
const TUFTED_CAD=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9kA","filename":"Cognac_Tufted_Sofa_CAD.jpg","size":287029});
const TUFTED_LISTING=Object.freeze({"id":"cognac-tufted-mid-century-sofa","name":"Cognac Tufted Mid-Century Sofa","era":"Mid-Century Modern","category":"Furniture","room":"Living Room","material":"Cognac leather and walnut","price":2.99,"image":"/preview/cognac-tufted-sofa-reference.jpg","desc":"Two broad seat cushions, a four-button tufted back and a pair of cylindrical bolsters give this cognac leather sofa its low, tailored profile. Tapered walnut legs support the frame. Includes SketchUp, Blender, FBX, textured OBJ, four-view DXF, five transparent PNGs, STL and 3MF. Overall size 86.5″ W × 37.5″ D × 34.5″ H.","kind":"collection","members":[],"active":true});
const EXECUTIVE_REFERENCE=Object.freeze({"filename":"Black_Quilted_Executive_Chair_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9pw","size":724347});
const EXECUTIVE_VIEWS=Object.freeze({"filename":"Black_Quilted_Executive_Chair_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9qQ","size":386966});
const EXECUTIVE_CAD=Object.freeze({"filename":"Black_Quilted_Executive_Chair_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9pQ","size":376191});
const EXECUTIVE_LISTING=Object.freeze({"id":"black-quilted-executive-chair","name":"Black Quilted Executive Chair","era":"Contemporary","category":"Furniture","room":"Office","material":"Black faux leather and metal","price":2.99,"image":"/preview/black-quilted-executive-chair-reference.jpg","desc":"A diamond-quilted back, contrast stitching and padded flip-up arms distinguish this black faux leather office chair. The model shows both arms down and the seat at its lowest setting. Digital download only. Includes SketchUp, Blender, FBX, textured OBJ, a four-view DXF, five transparent PNGs, STL and 3MF. Overall size 29″ W × 29″ D × 45″ H.","kind":"collection","members":[],"active":true});
const CARAMEL_REFERENCE=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9qg","size":749546,"filename":"Caramel_Tufted_Mid_Century_Armchair_Reference.jpg"});
const CARAMEL_VIEWS=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9rA","size":461637,"filename":"Caramel_Tufted_Mid_Century_Armchair_Views.jpg"});
const CARAMEL_CAD=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9qw","size":298837,"filename":"Caramel_Tufted_Mid_Century_Armchair_CAD.jpg"});
const CARAMEL_LISTING=Object.freeze({"id":"caramel-tufted-mid-century-armchair","name":"Caramel Tufted Mid-Century Armchair","era":"Mid-Century Modern","category":"Furniture","room":"Living Room","material":"Caramel faux leather and walnut-stained wood","price":2.99,"image":"/preview/caramel-tufted-mid-century-armchair-reference.jpg","desc":"Caramel faux leather wraps the tufted seat and gently reclined back. The walnut-stained frame has tapered legs, slim armrests and a curved rail under the seat. Digital download only. Includes SketchUp, Blender, FBX, textured OBJ, a four-view DXF, five transparent PNGs, STL and 3MF. Overall size 24″ W × 27″ D × 29.1″ H.","kind":"collection","members":[],"active":true});
const CHESTNUT_ARMCHAIR=Object.freeze({"id":"chestnut-chesterfield-armchair","name":"Chestnut Chesterfield Armchair","era":"Traditional","category":"Furniture","room":"Living Room","material":"Chestnut faux leather, wood and brass","price":2.99,"image":"/preview/chestnut-chesterfield-armchair-reference.jpg","desc":"A single box cushion sits between rolled arms with brass nailhead trim. Deep button tufting wraps from the back onto the inside of each arm. Digital download only. 40″ W × 32″ D × 27″ H","kind":"collection","members":[],"active":true});
const CHESTNUT_LOVESEAT=Object.freeze({"id":"chestnut-chesterfield-loveseat","name":"Chestnut Chesterfield Loveseat","era":"Traditional","category":"Furniture","room":"Living Room","material":"Chestnut faux leather, wood and brass","price":2.99,"image":"/preview/chestnut-chesterfield-loveseat-reference.jpg","desc":"Two separate seat cushions and turned feet give this compact loveseat the proportions of the matching sofa. Digital download only. 62″ W × 32″ D × 27″ H","kind":"collection","members":[],"active":true});
const ASH_PENDANT=Object.freeze({"id":"beige-ash-pendant-lamp","name":"Beige & Ash Pendant Lamp","era":"Contemporary","category":"Lighting","room":"Pendant Lamps","material":"Beige powder-coated steel, solid ash and nickel-plated hardware","price":2.99,"image":"/preview/beige-ash-pendant-lamp-reference.jpg","desc":"A flared beige steel pendant with an ash cord adjuster. Includes two hanging heights, matching CAD drawings and 14 transparent PNG views. Digital download only. Ø 380 mm × 210 mm head · 700 mm and 1,800 mm drops","tags":"IKEA SJÖMAKT SJOMAKT SJOEMAKT 105.956.89 10595689 hanging ceiling pendant lights lighting fixture beige cream enamel metal steel cord loop wood ash adjustable cobbler lamp kitchen island dining room retro","kind":"collection","members":[],"active":true});
const GOOSENECK_SCONCE=Object.freeze({"id":"textured-black-gooseneck-wall-sconce","name":"Textured Black Gooseneck Wall Sconce","era":"Farmhouse","category":"Lighting","room":"Wall Sconces","material":"Textured black finish on steel and aluminum","price":2.99,"desc":"A curved arm carries a flared black metal shade with a rolled rim. Includes editable 3D models, six full-scale CAD views and eight transparent PNGs. Digital download only. 8″ W × 10.25″ D × 8.25″ H","tags":"Home Depot Progress Lighting District P5622-31 P562231 319660644 outdoor exterior porch lantern barn light wall sconces wall lights farmhouse coastal industrial gooseneck goose neck reflector black metal steel aluminum E26 A19","image":"/preview/textured-black-gooseneck-wall-sconce-reference.jpg","kind":"collection","members":[],"active":true});
const WHITE_LANTERN=Object.freeze({"id":"matte-white-outdoor-lantern-wall-sconce","name":"Matte White Outdoor Lantern Wall Sconce","era":"Farmhouse","category":"Lighting","room":"Wall Sconces","material":"Matte white finish and clear beveled glass","price":2.99,"desc":"A matte white frame surrounds six curved panes of clear beveled glass. Includes editable 3D models, six full-scale CAD views and eight transparent PNGs. Digital download only. 7″ W × 9″ D (estimated) × 17.3″ H","tags":"Home Depot Hampton Bay Alexandria HBI-4192-WH HBI4192WH 202051444 outdoor exterior porch lantern wall sconces wall lights farmhouse traditional motion sensing motion sensor dusk to dawn matte white clear beveled glass E26 A19","image":"/preview/matte-white-outdoor-lantern-wall-sconce-reference.jpg","kind":"collection","members":[],"active":true});
const BELL_SCONCE=Object.freeze({"id":"black-bell-shade-wall-sconce","name":"Black Bell Shade Wall Sconce","era":"Farmhouse","category":"Lighting","room":"Wall Sconces","material":"Black metal","price":2.99,"desc":"A slender brace supports the curved arm above a flared black shade with a rolled rim. Includes editable 3D models, six full-scale CAD views and eight transparent PNGs. Digital download only. 9″ W × 12″ D × 11″ H","tags":"Home Depot Hampton Bay Wetherby BALEXT-136 BALEXT136 333291277 outdoor exterior porch barn light wall sconces wall lights farmhouse industrial black metal E26 A19","image":"/preview/black-bell-shade-wall-sconce-reference.jpg","kind":"collection","members":[],"active":true});
const MISSION_SCONCE=Object.freeze({"id":"bronze-mission-outdoor-wall-sconce","name":"Bronze Mission Outdoor Wall Sconce","era":"Craftsman","category":"Lighting","room":"Wall Sconces","material":"Bronze-finished iron and pearl mission glass","price":2.99,"desc":"A tapered bronze grille frames four pearl glass panels beneath a stepped roof. Includes editable 3D models, six full-scale CAD views and eight transparent PNGs. Digital download only. 5.75″ W × 6.87″ D × 10.625″ H","tags":"Home Depot Home Decorators Collection Port Oxford TOBALO-004 338835424 1005583132 lantern exterior porch craftsman mission outdoor wall sconces wall lights oil rubbed chestnut bronze glass motion sensing dusk to dawn E26","image":"/preview/bronze-mission-outdoor-wall-sconce-reference.jpg","kind":"collection","members":[],"active":true});
const CERAMIC_PENDANT=Object.freeze({"id":"fluted-off-white-ceramic-pendant-lamp","name":"Fluted Off-White Ceramic Pendant Lamp","era":"Traditional","category":"Lighting","room":"Pendant Lamps","material":"Off-white stoneware and brass-tone fittings","price":2.99,"image":"/preview/fluted-off-white-ceramic-pendant-lamp-reference.jpg","desc":"A fluted bell-shaped shade hangs from a white textile cord. Includes editable 3D models, nine transparent PNG views and full-scale CAD drawings. Digital download only. Ø 240 mm × 1,600 mm drop (9.45″ × 62.99″)","tags":"IKEA SKIVTOFS 905.967.84 90596784 ribbed fluted bell shade off white ceramic stoneware hanging ceiling light fixture pendant lamps brass textile cord E26","kind":"collection","members":[],"active":true});
const STOCKHOLM=Object.freeze({"id":"stockholm-2025-pendant-lamp","name":"STOCKHOLM 2025 Glass & Brass Pendant Lamp","era":"Contemporary","category":"Lighting","room":"Pendant Lamps","material":"Clear glass and brass-plated steel","price":2.99,"image":"/preview/stockholm-2025-pendant-lamp-reference.jpg","desc":"A two-tier pendant lamp with 54 clear glass tubes hanging from brass-plated hooks. Choose a 50 cm or 80 cm drop. Digital download only. Ø 540 mm × 500 or 800 mm drop","tags":"IKEA STOCKHOLM 2025 205.859.58 20585958 pendant lamps chandelier ceiling lighting brass plated metal circular frame clear glass tubes hanging fixture dining room two tiers","kind":"collection","members":[],"active":true});
const LAUTERS=Object.freeze({"id":"lauters-floor-lamp","name":"LAUTERS Ash & White Floor Lamp","era":"Contemporary","category":"Lighting","room":"Floor Lamps","material":"Ash and white textile","price":2.99,"image":"/preview/lauters-floor-lamp-reference.jpg","desc":"An ash tripod floor lamp with a white drum shade and a braided cord wrapped around a wooden spool. Choose the 119 cm or 151 cm height. Digital download only. 546.93 mm W × 494.84 mm D × 1190 or 1510 mm H","tags":"IKEA LAUTERS 004.050.48 00405048 adjustable tripod floor lamp standing light natural ash wood white fabric drum shade reading lamps cord winder","kind":"collection","members":[],"active":true});
const FORSA=Object.freeze({"id":"forsa-work-lamp","name":"FORSÅ Nickel-Plated Work Lamp","era":"Contemporary","category":"Lighting","room":"Desk Lamps","material":"Nickel-plated steel","price":2.99,"image":"/preview/forsa-work-lamp-reference.jpg","desc":"A nickel-plated desk lamp with a domed shade and two spring-balanced arms. Choose the 14″ pose for a wider reach or the 19.15″ pose for a taller profile. Digital download only. 18.85″ W × 6″ D × 14″ H or 15.97″ W × 6″ D × 19.15″ H","tags":"IKEA FORSA FORSÅ 601.467.64 adjustable work light desk lamp reading task lamps spring balanced swing arm silver metal office drafting table","kind":"collection","members":[],"active":true});
const GULLSUDARE=Object.freeze({"id":"gullsudare-pendant-shade","name":"GULLSUDARE Rice Paper Pendant Shade","era":"Contemporary","category":"Lighting","room":"Pendant Shades","material":"White rice paper and steel","price":2.99,"image":"/preview/gullsudare-pendant-shade-reference.jpg","desc":"A round paper lantern with fine horizontal ribs and a slim steel frame. The white rice paper texture follows the ribs and seams inside and out. Digital download only. Ø 27.56″ × 26.17″ H (700 × 664.6 mm) including the clip","tags":"IKEA GULLSUDARE 805.836.16 paper lantern lampshade lamp shades hanging pendant light globe ceiling fixture","kind":"collection","members":[],"active":true});
const ROUND_ARM_SOFA=Object.freeze({"id":"gray-beige-round-arm-sofa","name":"Gray-Beige Round-Arm Bench Sofa","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Gray-beige woven fabric and black legs","price":2.99,"image":"/preview/gray-beige-round-arm-sofa-reference.jpg","desc":"A gray-beige sofa with a single bench cushion, rounded arms and black legs. Includes 3D models, transparent PNGs and DWG and DXF drawings. Digital download only. 73⅝″ W × 31⅛″ D × 30⅜″ H","kind":"collection","members":[],"active":true});
const LOW_ARM_SECTIONAL=Object.freeze({"id":"low-arm-sectional-with-chaise","name":"Low-Arm Sectional with Chaise","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Light brown-beige woven fabric","price":2.99,"image":"/preview/low-arm-sectional-with-chaise-reference.jpg","desc":"A four-seat sectional with low arms, rounded cushions and raised piping in a light brown-beige weave. The chaise is on the right when you face the sofa. Digital download only. 125¼″ W × 64⅛″ D × 32⅝″ H","kind":"collection","members":[],"active":true});
const BLUE_CHAISE=Object.freeze({"id":"blue-velvet-chaise","name":"Blue Velvet Chaise","era":"Traditional","category":"Furniture","room":"Living Room","material":"Blue velvet, nickel and wood","price":2.99,"image":"/preview/blue-velvet-chaise-reference.jpg","desc":"Diamond tufting follows the curve of the seat and back. Rolled velvet edges meet nickel nailheads along both sides, and a removable bolster rests at the base of the back. Digital download only. 64.43″ L × 24.5″ W × 33.54″ H","kind":"collection","members":[],"active":true});
const CHESTNUT_SOFA=Object.freeze({"id":"chestnut-chesterfield-sofa","name":"Chestnut Chesterfield Sofa","era":"Traditional","category":"Furniture","room":"Living Room","material":"Chestnut faux leather, wood and brass","price":2.99,"image":"/preview/chestnut-chesterfield-sofa-reference.jpg","desc":"Three box cushions sit below a continuous diamond-tufted back with rolled arms, brass nailheads and turned feet. Digital download only. 84½″ W × 32″ D × 27″ H","kind":"collection","members":[],"active":true});
const CHESTNUT_SET=Object.freeze({"id":"chestnut-chesterfield-set","name":"Chestnut Chesterfield Living Room Set","era":"Traditional","category":"Furniture","room":"Living Room","material":"Chestnut faux leather, wood and brass","price":6.99,"image":"/preview/chestnut-chesterfield-set-reference.jpg","desc":"The matching armchair, two-seat loveseat and three-seat sofa in one purchase. Includes the same three ZIP files sold individually. Digital download only.","kind":"bundle","members":["chestnut-chesterfield-armchair","chestnut-chesterfield-loveseat","chestnut-chesterfield-sofa"],"active":true});
const CEMENT_62=Object.freeze({"id":"cement-track-arm-loveseat-62","name":"62″ Cement Track Arm Loveseat","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Cement woven upholstery and espresso feet","price":2.99,"image":"/preview/cement-track-arm-loveseat-62-reference.jpg","desc":"Two loose seat cushions fit between slim arms on this 62″ loveseat. Includes 3D models, transparent PNGs and full-scale CAD drawings. Digital download only. 62″ W × 41″ D × 37″ H","kind":"collection","members":[],"active":true});
const CEMENT_73=Object.freeze({"id":"cement-track-arm-apartment-sofa-73","name":"73″ Cement Track Arm Apartment Sofa","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Cement woven upholstery and espresso feet","price":2.99,"image":"/preview/cement-track-arm-apartment-sofa-73-reference.jpg","desc":"This apartment sofa pairs a 73″ frame with two wide seats and low track arms. Includes 3D models, transparent PNGs and full-scale CAD drawings. Digital download only. 73″ W × 41″ D × 37″ H","kind":"collection","members":[],"active":true});
const CEMENT_83=Object.freeze({"id":"cement-track-arm-sofa-83","name":"83″ Cement Track Arm Sofa","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Cement woven upholstery and espresso feet","price":2.99,"image":"/preview/cement-track-arm-sofa-83-reference.jpg","desc":"Two broad seat cushions meet at the center of this 83″ sofa. Includes 3D models, transparent PNGs and full-scale CAD drawings. Digital download only. 83″ W × 41″ D × 37″ H","kind":"collection","members":[],"active":true});
const CEMENT_93=Object.freeze({"id":"cement-track-arm-sofa-93","name":"93″ Cement Track Arm Sofa","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Cement woven upholstery and espresso feet","price":2.99,"image":"/preview/cement-track-arm-sofa-93-reference.jpg","desc":"The 93″ sofa has two wide seats, a low upholstered base and straight arms. Includes 3D models, transparent PNGs and full-scale CAD drawings. Digital download only. 93″ W × 41″ D × 37″ H","kind":"collection","members":[],"active":true});
const CEMENT_105=Object.freeze({"id":"cement-track-arm-grande-sofa-105","name":"105″ Cement Track Arm Grande Sofa","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Cement woven upholstery and espresso feet","price":2.99,"image":"/preview/cement-track-arm-grande-sofa-105-reference.jpg","desc":"The 105″ sofa has three seat cushions and three matching back cushions. Includes 3D models, transparent PNGs and full-scale CAD drawings. Digital download only. 105″ W × 41″ D × 37″ H","kind":"collection","members":[],"active":true});
const CEMENT_SET=Object.freeze({"id":"cement-track-arm-sofa-bundle","name":"Cement Track Arm Sofa Bundle","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Cement woven upholstery and espresso feet","price":9.99,"image":"/preview/cement-track-arm-sofa-bundle-reference.jpg","desc":"Compare the 62″ loveseat, 73″ apartment sofa, 83″ and 93″ sofas and 105″ grande sofa in one room layout. Five digital packs with 3D models, transparent PNGs and full-scale CAD drawings.","kind":"bundle","members":["cement-track-arm-loveseat-62","cement-track-arm-apartment-sofa-73","cement-track-arm-sofa-83","cement-track-arm-sofa-93","cement-track-arm-grande-sofa-105"],"active":true});
const ASH_DINING_SET=Object.freeze({"id":"ash-dining-set","name":"Ash Dining Set","era":"Contemporary","category":"Furniture","room":"Dining","material":"Ash veneer, birch and woven upholstery","price":7.99,"image":"/social/ash-dining-set.jpg","desc":"Two ash tables (140 and 200 cm) and two matching chairs, one with a wood seat and one upholstered. Four digital packs. The 140 cm table includes DAE and DXF without native SKP or DWG.","kind":"bundle","members":["ash-tapered-dining-table","ash-tapered-dining-table-200cm","curved-back-ash-dining-chair","upholstered-ash-dining-chair"],"active":true});
const STORAGE_BUNDLE=Object.freeze({"id":"black-steel-and-pine-storage-bundle","name":"Black Steel and Pine Storage Bundle","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Stained pine and black powder-coated steel","price":9.99,"image":"/preview/black-steel-and-pine-storage-bundle-reference.jpg","desc":"Two bookcase widths, a media console and a TV console with matching shelving. Save $1.97 on all four packs.","tags":"IKEA FJÄLLBO FJALLBO FJAELLBO industrial bookcases shelving storage media console TV","kind":"bundle","members":["black-steel-and-pine-bookcase","narrow-black-steel-and-pine-bookcase","black-steel-and-pine-media-console","black-steel-and-pine-tv-console-with-shelving"],"active":true});
const EUCALYPTUS_SET=Object.freeze({"id":"eucalyptus-outdoor-dining-seating-set","name":"Eucalyptus Outdoor Dining & Seating Set","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Brown-stained eucalyptus wood","price":10,"image":"/preview/eucalyptus-outdoor-dining-seating-set-reference.jpg","desc":"A diamond-back armchair and two-seat bench, plus round and rectangular dining tables. Includes all four digital packs.","kind":"bundle","members":["diamond-back-eucalyptus-outdoor-armchair","diamond-back-eucalyptus-outdoor-loveseat","round-slatted-eucalyptus-outdoor-dining-table","rectangular-slatted-eucalyptus-outdoor-dining-table"],"active":true});
const SPOOL_SET=Object.freeze({"id":"spool-201-202-outdoor-set","name":"Woven Outdoor Lounge Set","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Powder-coated steel and padded webbing","price":4.99,"image":"/preview/spool-201-202-outdoor-set.jpg","desc":"Pair the woven lounge chair with the woven two-seat sofa. Includes both complete digital downloads.","kind":"bundle","members":["spool-201-outdoor-lounge-chair","spool-202-outdoor-sofa"],"active":true});
const BONDHOLMEN_LOVESEAT=Object.freeze({"id":"diamond-back-eucalyptus-outdoor-loveseat","name":"Diamond-Back Eucalyptus Outdoor Loveseat","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Brown-stained eucalyptus wood","price":2.99,"image":"/preview/diamond-back-eucalyptus-outdoor-loveseat-reference.jpg","desc":"Twin open diamonds frame the back of this brown eucalyptus loveseat, with wide arms and a slatted seat. Frame only, without cushions. Digital download only. 54¾″ W × 31⅞″ D × 28¾″ H · 11¾″ seat height · SKP, BLEND, FBX, OBJ + MTL, GLB, DAE, DWG, DXF and PNG.","kind":"collection","members":[],"active":true});
const SPOOL202=Object.freeze({"id":"spool-202-outdoor-sofa","name":"Woven Two-Seat Outdoor Sofa","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Powder-coated steel, padded webbing and ivory upholstery","price":2.99,"image":"/preview/spool-202-outdoor-sofa-reference.jpg","desc":"Charcoal padded straps weave around the curved steel frame of this two-seat outdoor sofa. An ivory bench cushion and three loose pillows complete the model. Digital download only. 71.7″ W × 38.2″ D × 34.5″ H with pillows · 31.1″ to top of webbing · 30.2″ to top of steel frame · 15″ seat height · SKP, BLEND, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const FLOWS=Object.freeze({"id":"flows-3-seater-outdoor-sofa","name":"Teak Three-Seat Outdoor Sofa","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Dark teak, aluminum and woven upholstery","price":2.99,"image":"/preview/flows-3-seater-outdoor-sofa-reference.jpg","desc":"Two wide seat cushions rest on a dark teak and aluminum frame. Eight loose pillows in sea glass and deep green contrast with the oatmeal weave. Digital download only. 101.8″ W × 36.6″ D × 28.7″ H · 15.2″ seat height · SKP, BLEND, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const ACANTHUS_CORBEL=Object.freeze({"id":"acanthus-leaf-corbel","name":"Acanthus Leaf Corbel","era":"Classical","category":"Architecture","room":"Millwork","material":"Primed white","price":3.49,"image":"/preview/acanthus-leaf-corbel-reference.jpg","desc":"Layered acanthus leaves curl over the face of this primed white corbel, with a continuous scroll on each side. 5¼″ W × 8⅜″ H × 3¼″ projection · SketchUp, Blender, FBX, OBJ, GLB, DWG, DXF, PNG, STL and 3MF. Digital download only.","kind":"collection","members":[],"active":true});
const DOUBLE_SCROLL=Object.freeze({"id":"double-scroll-corbel","name":"Double Scroll Corbel","era":"Classical","category":"Architecture","room":"Millwork","material":"Primed white","price":3.49,"image":"/preview/double-scroll-corbel-reference.jpg","desc":"A tapered corbel with continuous scrolls, a rounded center rib and a stepped foot. Use it beneath a mantel, shelf or cornice in a scenic model or interior rendering. Digital download only. 4″ W × 7½″ H × 4″ projection · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const OVAL_SCROLL=Object.freeze({"id":"oval-scroll-cartouche","name":"Oval Scroll Cartouche","era":"Classical","category":"Architecture","room":"Millwork","material":"Primed white","price":3.49,"image":"/preview/oval-scroll-cartouche-reference.jpg","desc":"A raised oval framed by fluted scrolls and acanthus leaves. Place this flat-backed onlay above a door, on a wall panel or across a cabinet rail. Digital download only. 12⅝″ W × 5″ H × 1⅜″ projection · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const SCROLL_CAPITAL=Object.freeze({"id":"carved-scroll-pilaster-capital","name":"Carved Scroll Pilaster Capital","era":"Classical","category":"Architecture","room":"Millwork","material":"Primed white","price":3.49,"image":"/preview/carved-scroll-pilaster-capital-reference.jpg","desc":"Paired scrolls frame a central rosette above layered acanthus leaves. Use this flat-backed capital to finish a pilaster, doorway or scenic wall. Digital download only. 17½″ W × 11⅞″ H × 5¼″ projection · Base 9⅝″ W × 2″ projection · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const FLAT_NEWEL=Object.freeze({"id":"flat-cap-oak-newel-post","name":"Flat Cap Oak Newel Post","era":"Traditional","category":"Architecture","room":"Millwork","subcategory":"Newel Posts","material":"Unfinished red oak","price":2.99,"image":"/preview/flat-cap-oak-newel-post-reference.jpg","desc":"A red oak staircase post with a low rounded cap, stepped trim and a sliding base sleeve. Adjust the height in SketchUp by moving the upper post inside the sleeve. Digital download only. 6¼″ square base · 6.68″ widest trim · 55″ H · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const BARLEY_NEWEL=Object.freeze({"id":"barley-twist-oak-newel-post","name":"Barley Twist Oak Newel Post","era":"Traditional","category":"Architecture","room":"Millwork","subcategory":"Newel Posts","material":"Unfinished red oak","price":2.99,"image":"/preview/barley-twist-oak-newel-post-reference.jpg","desc":"A red oak stair post with a carved barley twist shaft, beaded collars and a ball finial above a square rail block. Digital download only. 3¼″ square · 48″ H · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const OAK_NEWEL=Object.freeze({"id":"red-oak-box-newel-post","name":"Red Oak Box Newel Post","era":"Traditional","category":"Architecture","room":"Millwork","subcategory":"Newel Posts","material":"Unfinished red oak","price":2.99,"image":"/preview/red-oak-box-newel-post-reference.jpg","desc":"A square red oak stair post with a raised cap, two rounded beads and a wide base collar. Use it to anchor a staircase or landing in a scenic model or interior rendering. Digital download only. 5″ square base · 6.09″ square cap · 56″ H · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const NEWEL=Object.freeze({"id":"ball-top-newel-post","name":"Ball Top Newel Post","era":"Traditional","category":"Architecture","room":"Millwork","subcategory":"Newel Posts","material":"Unfinished poplar","price":2.99,"image":"/preview/ball-top-newel-post-reference.jpg","desc":"A turned poplar stair post with a ball finial, square rail block and tapered shaft. Use it at the foot of a staircase in a scenic model or interior rendering. Digital download only. 3″ W × 3″ D × 48″ H · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const CORINTHIAN_LEAF=Object.freeze({"id":"corinthian-leaf-capital","name":"Corinthian Leaf Capital","era":"Classical","category":"Architecture","room":"Millwork","material":"Primed white","price":3.49,"image":"/preview/corinthian-leaf-capital-reference.jpg","desc":"A flat-backed Corinthian capital with diagonal scrolls, a curved crown and two tiers of curled acanthus leaves. Use it to finish pilasters and scenic door surrounds. Digital download only. 25¼″ W × 24⅝″ H × 8¼″ projection · Base 19⅛″ W × 2¾″ projection · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const CHERRY_SLAT=Object.freeze({"id":"cherry-slat-bookcase","name":"Cherry Slat Bookcase","era":"Arts & Crafts","category":"Furniture","room":"Storage","material":"Cherry finish","price":2.99,"image":"/preview/cherry-slat-bookcase-reference.jpg","desc":"A low, open-back bookcase with three vertical slats at each end, a fixed lower deck and an adjustable shelf. Digital download only. 31″ W × 14″ D × 24″ H · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const STAGGERED_GRID=Object.freeze({"id":"staggered-grid-bookcase","name":"Staggered Grid Bookcase","era":"Industrial","category":"Furniture","room":"Storage","material":"Rustic brown wood and black steel","price":2.99,"image":"/preview/staggered-grid-bookcase-reference.jpg","desc":"Eight brown wood-grain shelves step around an open center in a black steel frame. A wire grid backs the upper shelf. Digital download only. 55.1″ W × 11.8″ D × 69.7″ H · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const EIGHT_BAY=Object.freeze({"id":"eight-bay-walnut-bookcase","name":"Eight Bay Walnut Bookcase","era":"Mid-century modern","category":"Furniture","room":"Storage","material":"Walnut finish","price":2.99,"image":"/preview/eight-bay-walnut-bookcase-reference.jpg","desc":"Eight cubbies sit on five tapered legs. The two wider center bays fit long rows of books, with three smaller openings above and below. Digital download only. 55.1″ W × 9.4″ D × 42.5″ H · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const HALF_MOON=Object.freeze({"id":"geometric-half-moon-bookcase-set","name":"Geometric Half-Moon Bookcase Set","era":"Contemporary","category":"Furniture","room":"Storage","material":"Rustic brown wood and black steel","price":2.99,"image":"/preview/geometric-half-moon-bookcase-set-reference.jpg","desc":"Two mirrored bookcases form a circle around the center shelves. Place them together or separate them to frame a doorway or fireplace. Each unit has nine wood-grain shelves in a black metal frame. Digital download only. 78.4″ W × 11.8″ D × 70.9″ H together · 39.2″ W per unit · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const SUNMORY=Object.freeze({"id":"sunmory-tree-bookcase","name":"Tree Bookcase","era":"Contemporary","category":"Furniture","room":"Storage","material":"Rustic brown engineered wood","price":2.99,"image":"/preview/tree-bookcase-reference.jpg","desc":"Six angled shelves alternate left and right like branches along a central spine. An adjustable shelf divides the open base into two cubbies. The narrow bookcase has a rustic brown wood-grain finish. Digital download only. 14.57″ W × 7.87″ D × 47.4″ H · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const RECTANGULAR_EUCALYPTUS=Object.freeze({"id":"rectangular-slatted-eucalyptus-outdoor-dining-table","name":"Rectangular Slatted Eucalyptus Outdoor Dining Table","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Brown-stained eucalyptus wood","price":2.99,"image":"/preview/rectangular-slatted-eucalyptus-outdoor-dining-table-reference.jpg","desc":"A slatted patio table for six with diagonal braces and a center umbrella hole. 92½″ L × 35⅜″ W × 29⅛″ H. Digital download only.","kind":"collection","members":[],"active":true});
const EUCALYPTUS_TABLE=Object.freeze({"id":"round-slatted-eucalyptus-outdoor-dining-table","name":"Round Slatted Eucalyptus Outdoor Dining Table","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Brown-stained eucalyptus wood","price":2.99,"image":"/preview/round-slatted-eucalyptus-outdoor-dining-table-reference.jpg","desc":"A round patio table for four with 38 slats, a segmented rim and a crossed base. 42½″ diameter × 29⅛″ high. Digital download only.","kind":"collection","members":[],"active":true});
const WALNUT_DIVIDER=Object.freeze({"id":"double-sided-walnut-bookcase-68","name":"68″ Double-Sided Walnut Bookcase","era":"Contemporary","category":"Furniture","room":"Storage","material":"Natural walnut veneer and hardwood","price":2.99,"image":"/preview/double-sided-walnut-bookcase-68-reference.jpg","desc":"Divide a room while keeping sightlines open above the two cabinets. Four walnut shelves rest on stepped brackets, with 14 inches of clearance between tiers. 68″ W × 18″ D × 86″ H. Digital download with 3D models, CAD drawings and transparent PNG views.","tags":"Crate & Barrel Steppe 424936 double sided room divider etagere bookshelf shelves storage shelving wood cabinets walnut 68 inch","kind":"collection","members":[],"active":true});
const STEEL_PINE_BOOKCASE=Object.freeze({"id":"black-steel-and-pine-bookcase","name":"Black Steel and Pine Bookcase","era":"Contemporary","category":"Furniture","room":"Storage","material":"Stained pine and black powder-coated steel","price":2.99,"image":"/preview/black-steel-and-pine-bookcase-reference.jpg","desc":"Keep the wall visible behind books and props with this open four-tier bookcase. Three stained pine surfaces sit above a steel mesh shelf. Hide the mesh tag in SketchUp for a simpler drafting view. 39⅜″ W × 14⅛″ D × 53½″ H. Digital download only.","tags":"IKEA FJÄLLBO FJALLBO FJAELLBO 703.392.91 70339291 industrial bookshelf book shelf shelving unit open shelves four tier 4 tier wood steel metal diamond mesh hardware","kind":"collection","members":[],"active":true});
const CREAM_CHAISE=Object.freeze({"id":"cream-chaise-sectional-and-ottoman","name":"Cream Chaise Sectional and Ottoman","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Cream upholstery and blonde oak finish","price":2.99,"image":"/preview/cream-chaise-sectional-and-ottoman-reference.jpg","desc":"A left-chaise sectional with three back cushions, slim arms and a separate ottoman. Sofa 101.6″ W × 66.5″ D × 31.1″ H. Digital download only.","tags":"Castlery Owen II cream basketweave sectional sofa couch left chaise lounge ottoman blonde oak L shaped","kind":"collection","members":[],"active":true});
const HONEY_ACACIA=Object.freeze({"id":"honey-acacia-media-console","name":"Honey Acacia Media Console","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Honey-toned acacia and black metal","price":2.99,"image":"/preview/honey-acacia-media-console-reference.jpg","desc":"A low TV stand with two cabinet doors, stacked drawers and open shelves for media equipment. 78.7″ W × 17.7″ D × 23.6″ H. Digital download only.","tags":"Castlery Seb 40550097 mid-century modern TV stand television cabinet entertainment center 200cm acacia splayed legs black pulls","kind":"collection","members":[],"active":true});
const STEEL_PINE_MEDIA=Object.freeze({"id":"black-steel-and-pine-media-console","name":"Black Steel and Pine Media Console","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Stained pine and black powder-coated steel","price":2.99,"image":"/preview/black-steel-and-pine-media-console-reference.jpg","desc":"Three steel mesh doors reveal a continuous pine shelf and an open back for cables. In SketchUp, rotate each door at its hinge or use the Interior scene to see the full shelf. 59″ W × 14⅛″ D × 21¼″ H. Digital download only.","tags":"IKEA FJÄLLBO FJALLBO FJAELLBO 605.664.39 60566439 TV unit television stand TV cabinet entertainment center industrial low cabinet three doors mesh steel stained pine adjustable feet open back","kind":"collection","members":[],"active":true});
const STEEL_PINE_SET=Object.freeze({"id":"black-steel-and-pine-tv-console-with-shelving","name":"Black Steel and Pine TV Console with Shelving","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Stained pine and black powder-coated steel","price":2.99,"image":"/preview/black-steel-and-pine-tv-console-with-shelving-reference.jpg","desc":"A two-door shelving unit pairs with a three-door TV console. The middle shelf lines up with the console top. Place them side by side or move them independently in SketchUp and Blender. Both pieces are included. 98⅜″ W × 14⅛″ D × 37⅜″ H. Digital download only.","tags":"IKEA FJÄLLBO FJALLBO FJAELLBO 995.728.68 99572868 503.392.92 50339292 industrial media console TV stand shelf combination storage unit shelving cabinet entertainment center steel diamond mesh pine two piece set open back TV storage combination matching two-piece cabinet set","kind":"collection","members":[],"active":true});
const NARROW_STEEL_PINE_BOOKCASE=Object.freeze({"id":"narrow-black-steel-and-pine-bookcase","name":"Narrow Black Steel and Pine Bookcase","era":"Contemporary","category":"Furniture","room":"Storage","material":"Stained pine and black powder-coated steel","price":2.99,"image":"/preview/narrow-black-steel-and-pine-bookcase-reference.jpg","desc":"Fit a bookcase into a narrow alcove while keeping the wall visible behind the props. Three open steel mesh shelves sit below a stained pine top. Hide the mesh in SketchUp for a cleaner elevation. 20⅛″ W × 14⅛″ D × 53½″ H. Digital download only.","tags":"IKEA FJÄLLBO FJALLBO FJAELLBO 703.421.99 70342199 narrow industrial bookshelf shelf unit shelving shelves open back metal mesh steel bookcase pine adjustable feet black four-tier","kind":"collection","members":[],"active":true});
const PINE_CONSOLE=Object.freeze({"id":"stepped-arch-pine-console-72","name":"72″ Stepped Arch Pine Console Table","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Natural solid pine","price":2.99,"image":"/preview/stepped-arch-pine-console-72-reference.jpg","desc":"Five stepped arches frame the opening on both faces of this natural pine console. 72″ W × 16″ D × 30″ H. Includes 3D models, CAD drawings and transparent PNG views.","tags":"Crate & Barrel Valo 247975 sofa table console entryway hall waterfall pine wood arches stepped art deco 72 inch","kind":"collection","members":[],"active":true});
const PINE_BEDSIDE=Object.freeze({"id":"white-stained-pine-bedside-table","name":"White-Stained Pine Bedside Table","category":"Furniture","room":"Bedroom","material":"White-stained solid pine, clear acrylic lacquer","price":2.99,"image":"/preview/white-stained-pine-bedside-table-reference.jpg","desc":"A slim nightstand with tapered legs, an open lower shelf and a single drawer. Move the drawer separately in SketchUp to show the natural pine sides and striped liner. 18⅛″ W × 13¾″ D × 27½″ H.","tags":"IKEA HEMNES 202.004.56 20200456 nightstand night stand bedside table side table end table bedroom white stain pine drawer shelf tapered legs","kind":"collection","members":[],"active":true,"era":"Contemporary"});
const OVAL_VANITY=Object.freeze({"id":"white-oval-mirror-dressing-table","name":"White Dressing Table with Oval Mirror","category":"Furniture","room":"Bedroom","material":"White satin finish and tempered glass","price":2.99,"image":"/preview/white-oval-mirror-dressing-table-reference.jpg","desc":"A white vanity with a framed oval mirror, curved legs and a glass top. Two small drawers flank the mirror. A third, divided drawer slides out from the apron. 39⅜″ W × 19⅝″ D × 62⅝″ H.","tags":"IKEA HEMNES 303.744.13 30374413 vanity make-up makeup table dressing table dressing room bedroom boudoir mirror drawers white curved legs cabriole glass top","kind":"collection","members":[],"active":true,"era":"Contemporary"});
const OAK_CONSOLE=Object.freeze({"id":"curved-panel-oak-console-82","name":"82″ Curved Panel Oak Console Table","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Brown reclaimed oak and dark brass","price":2.99,"image":"/preview/curved-panel-oak-console-82-reference.jpg","desc":"Pairs of curved oak panels support a rectangular top and meet at dark brass connectors near the floor. 82″ W × 18″ D × 30″ H. Includes 3D models, CAD drawings and transparent PNG views.","tags":"Crate & Barrel Jale 626705 sofa table console entryway hall brown oak curved panel brass 82 inch","kind":"collection","members":[],"active":true});
const WAVE_CREDENZA=Object.freeze({"id":"wave-front-walnut-credenza-71","name":"71″ Wave Front Walnut Credenza","era":"Contemporary","category":"Furniture","room":"Dining","material":"Walnut veneer and solid walnut legs","price":2.99,"image":"/preview/wave-front-walnut-credenza-71-reference.jpg","desc":"Two carved waves run across the walnut doors and center drawers. Swing either door open or pull out a drawer to stage the credenza for a scene. 70⅞″ W × 18″ D × 30″ H. Digital download with 3D models, CAD drawings and transparent PNG views.","tags":"Crate & Barrel Apex 353220 sideboard dining room buffet credenza cabinet walnut veneer wave sculpted wood storage console drawers 71 inch","kind":"collection","members":[],"active":true});
const MANGO_CONSOLE=Object.freeze({"id":"carved-mango-wood-media-console-82","name":"82″ Carved Mango Wood Media Console","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Antique brown mango wood and gunmetal-finished iron","price":2.99,"image":"/preview/carved-mango-wood-media-console-82-reference.jpg","desc":"Five carved doors and two matching end panels wrap around a low media console on a gunmetal frame. Use the SketchUp interior scene to place props on the three fixed shelves. 82″ W × 18¼″ D × 27½″ H. Digital download with 3D models, CAD drawings and transparent PNG views.","tags":"Crate & Barrel Raffael 336299 honeycomb carved wood storage cabinet media console TV stand credenza sideboard living room five doors 82 inch","kind":"collection","members":[],"active":true});
const ASH_TABLE_200=Object.freeze({"id":"ash-tapered-dining-table-200cm","name":"Ash Tapered Dining Table — 200 cm","era":"Contemporary","category":"Furniture","room":"Dining","material":"Natural ash veneer and solid birch","price":2.99,"image":"/preview/ash-tapered-dining-table-200cm-reference.jpg","desc":"A long ash veneer dining table for six to eight, with rounded corners, a beveled edge and four splayed birch legs. 78¾″ L × 30¾″ D × 29⅛″ H. Digital download with SKP, BLEND, FBX, OBJ + MTL, GLB, DAE, DWG, DXF and transparent PNG views.","tags":"IKEA LISABO 105.637.73 10563773 200cm 200 cm 2000mm ash veneer birch Scandinavian dining kitchen table tapered legs 6 to 8 seats","kind":"collection","members":[],"active":true});
const ASH_TABLE=Object.freeze({"id":"ash-tapered-dining-table","name":"Ash Tapered Dining Table","era":"Contemporary","category":"Furniture","room":"Dining","material":"Natural ash veneer and solid birch","price":2.99,"image":"/preview/ash-tapered-dining-table-reference.jpg","desc":"A natural ash veneer tabletop with softly rounded corners, chamfered edges and four tapered, splayed birch legs. Digital download only. 55⅛″ W × 30¾″ D × 29⅛″ H · BLEND, FBX, OBJ + MTL, GLB, DAE, RB, DXF and PNG. Native SKP and DWG are not included.","tags":"IKEA LISABO 702.943.39 ash wood rectangular Scandinavian dining kitchen table tapered legs","kind":"collection","members":[],"active":true});
const DOCKSTA=Object.freeze({"id":"round-pedestal-dining-table-black","name":"Round Pedestal Dining Table — Black","era":"Contemporary","category":"Furniture","room":"Dining","material":"Black laminate and powder-coated steel","price":2.99,"image":"/preview/round-pedestal-dining-table-black-reference.jpg","desc":"A slim circular black tabletop rests on a flared central pedestal. Digital download only. 40½″ diameter × 29½″ H · SKP, BLEND, FBX, OBJ + MTL, GLB, DAE, DWG, DXF and PNG.","kind":"collection","members":[],"active":true});
const ANTINOMIA=Object.freeze({"id":"antinomia-dining-table","name":"Travertine & Walnut Dining Table","era":"Contemporary","category":"Furniture","room":"Dining","material":"Travertine and dark walnut","price":2.99,"image":"/preview/antinomia-dining-table-reference.jpg","desc":"A round travertine top slots into a dark walnut block above two curved supports. Includes three table sizes. Digital download only. Ø 160, 180 and 210 cm · 75 cm high · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const LYNCOHOME=Object.freeze({"id":"lyncohome-walnut-lift-top-coffee-table","name":"Walnut Lift-Top Coffee Table","era":"Mid-Century Modern","category":"Furniture","room":"Living Room","material":"Walnut finish and black metal","price":2.99,"image":"/preview/lyncohome-walnut-lift-top-coffee-table-reference.jpg","desc":"Use the closed table in a seating plan or show the raised work surface, twin lift arms and three storage compartments. Both positions come in one digital download. 43.3″ W × 18.9″ D × 17″ H closed · 25.7″ D × 22.5″ H open · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const CORVUS=Object.freeze({"id":"corvus-oval-dining-table","name":"Oval Porcelain Dining Table","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Gray porcelain and dark iroko wood","price":2.99,"image":"/preview/corvus-oval-dining-table-reference.jpg","desc":"A slim oval porcelain top rests on four angled iroko legs joined by crossed rails. Both sizes are included for outdoor dining plans, renderings and drafting. Digital download only. 200 × 120 cm and 240 × 137 cm · 75 cm high · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const BONDHOLMEN_ARMCHAIR=Object.freeze({"id":"diamond-back-eucalyptus-outdoor-armchair","name":"Diamond-Back Eucalyptus Outdoor Armchair","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Brown-stained eucalyptus wood","price":2.99,"image":"/preview/diamond-back-eucalyptus-outdoor-armchair-reference.jpg","desc":"A slatted outdoor dining chair with wide armrests and a diamond back. Includes textured 3D models, transparent PNG views and scaled CAD drawings. Digital download only. 24¾″ W × 24⅜″ D × 32⅝″ H · 16½″ seat height","kind":"collection","members":[],"active":true});
const ASH_PADDED_CHAIR=Object.freeze({"id":"upholstered-ash-dining-chair","name":"Upholstered Ash Dining Chair","era":"Contemporary","category":"Furniture","room":"Dining","material":"Ash veneer, birch and woven fabric","price":2.99,"image":"/preview/upholstered-ash-dining-chair-reference.jpg","desc":"A curved ash back and splayed birch legs frame a padded seat in a black and white weave. Includes textured 3D models, transparent PNG views and full-scale CAD drawings. 18⅛″ W × 20⅛″ D × 31½″ H · 18⅞″ seat height · Digital download only.","kind":"collection","members":[],"active":true});
const CARAMEL_CLUB=Object.freeze({"id":"caramel-boucle-club-chair","name":"Caramel Bouclé Club Chair","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Caramel bouclé and brown wood","price":2.99,"image":"/preview/caramel-boucle-club-chair-reference.jpg","desc":"A caramel bouclé club chair with curved arms, a tight seat and round wooden feet. 35″ W × 32″ D × 32″ H. Digital download only.","tags":"Joss and Main Crestino J110866257 caramel boucle accent armchair club chair brown lounge chair","kind":"collection","members":[],"active":true});
const GREEN_BARREL=Object.freeze({"id":"green-swivel-barrel-chair","name":"Green Swivel Barrel Chair","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Green bouclé and black metal","price":2.99,"image":"/preview/green-swivel-barrel-chair-reference.jpg","desc":"A green bouclé barrel chair with a continuous curved back, rounded arms and a recessed swivel base. 34.3″ W × 32.8″ D × 26.4″ H. Digital download only.","tags":"Joss and Main Latitude Run Munehito J110820182 green boucle accent armchair lounge tub swivel chair","kind":"collection","members":[],"active":true});
const HIGH_BACK_SWIVEL=Object.freeze({"id":"black-high-back-swivel-chair","name":"Black High-Back Swivel Chair","era":"Contemporary","category":"Furniture","room":"Office","material":"Black coated fabric, woven polyester and powder-coated steel","price":2.99,"image":"/preview/black-high-back-swivel-chair-reference.jpg","desc":"A tall swivel chair with a curved, padded back, perforated upholstery and two loop arms. The fixed seat height of 515 mm and arm height of 705 mm let you check desk clearance in a plan or elevation. Includes editable 3D models, six transparent views and full-scale CAD drawings. Digital download only.","tags":"IKEA MILLBERGET 00489397 Murum black rolling desk chair high back swivel chair padded loop arms computer task executive office chair","kind":"collection","members":[],"active":true});
const BLACK_MESH_CHAIR=Object.freeze({"id":"black-mesh-office-chair","name":"Black Mesh Office Chair","era":"Contemporary","category":"Furniture","room":"Office","material":"Black mesh, fabric, reinforced polyamide and steel","price":2.99,"image":"/preview/black-mesh-office-chair-reference.jpg","desc":"A curved mesh back and padded arms sit above a five-spoke base with twin casters. The fixed 510 mm seat height lets you check desk clearance in a plan or elevation. Includes editable 3D models, six transparent views and full-scale CAD drawings. Digital download only.","tags":"IKEA CENTERHALV 106.011.24 10601124 task chair desk computer rolling ergonomic swivel black mesh lumbar","kind":"collection","members":[],"active":true});
const CURVED_ASH_CHAIR=Object.freeze({"id":"curved-back-ash-dining-chair","name":"Curved-Back Ash Dining Chair","era":"Contemporary","category":"Furniture","room":"Dining","material":"Natural ash veneer and solid birch","price":2.99,"image":"/preview/curved-back-ash-dining-chair-reference.jpg","desc":"A dining chair with a curved ash back, a molded seat and splayed birch legs. Includes textured 3D models, seven transparent PNGs and full-scale CAD drawings. Digital download only. 18.11″ W × 20.08″ D × 31.50″ H · 17.72″ seat height","kind":"collection","members":[],"active":true});
const WOVEN_RATTAN_ARMCHAIR=Object.freeze({"id":"woven-rattan-outdoor-armchair","name":"Woven Rattan Outdoor Armchair","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Brown synthetic rattan","price":2.99,"image":"/preview/woven-rattan-outdoor-armchair-reference.jpg","desc":"Curved arms frame an open woven back and a tightly woven seat in brown synthetic rattan. Includes 3D models, seven transparent PNG views and full-scale CAD drawings. Digital download only. 24¾″ W × 28″ D × 32¼″ H · 16⅞″ seat height","kind":"collection","members":[],"active":true});
const ACACIA_RECLINER=Object.freeze({"id":"slatted-acacia-outdoor-reclining-chair","name":"Slatted Acacia Outdoor Reclining Chair","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Light brown-stained acacia wood","price":2.99,"image":"/preview/slatted-acacia-outdoor-reclining-chair-reference.jpg","desc":"A tall slatted patio chair in light brown acacia, modeled in one upright position. Includes textured 3D models, seven transparent PNG views and full-scale CAD drawings. Digital download only. 23.62″ W × 27.95″ D × 41.34″ H · 16.54″ seat height","kind":"collection","members":[],"active":true});
const SPOOL201=Object.freeze({"id":"spool-201-outdoor-lounge-chair","name":"Woven Outdoor Lounge Chair","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Cream steel, taupe webbing and upholstered cushions","price":2.99,"image":"/preview/spool-201-outdoor-lounge-chair-revb-reference.jpg","desc":"Taupe bands cross around the back of this outdoor chair, leaving the cream steel loops exposed at the arms. A sand seat cushion and two overlapping pillows in sand and slate complete the model. Digital download only. 106 W × 94 D × 79 H cm · 38 cm seat height · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const PATIO_CHAIR=Object.freeze({"id":"antique-bronze-patio-chair","name":"Antique Bronze Patio Chair","era":"Traditional","category":"Furniture","room":"Outdoor","material":"Cast aluminum in antique bronze","price":2.99,"image":"/preview/antique-bronze-patio-chair-reference.jpg","desc":"A lattice seat, arched back and scroll arms frame this cast-aluminum patio chair in antique bronze. Includes one chair. Digital download only. 20.4″ W × 19.6″ D × 32″ H · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const CARVER_TEAK=Object.freeze({"id":"carver-round-teak-dining-table","name":"Round Teak Dining Table","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Natural teak and powder-coated aluminum","price":2.99,"image":"/preview/carver-round-teak-dining-table-reference.jpg","desc":"Slatted teak runs in alternating directions around a central parasol opening. A dark aluminum frame supports the four sections. Digital download only. 139.5 cm diameter × 73 cm high · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const CARVER_NERO=Object.freeze({"id":"carver-round-nero-dining-table","name":"Round Ceramic Dining Table","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Nero ceramic and powder-coated aluminum","price":2.99,"image":"/preview/carver-round-nero-dining-table-reference.jpg","desc":"Four marble-veined ceramic panels meet at the center. A solid charcoal edge follows the curve of the tabletop. Digital download only. 139.5 cm diameter × 73 cm high · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const PATIO_TABLE=Object.freeze({"id":"antique-bronze-patio-table","name":"Antique Bronze Patio Table","era":"Traditional","category":"Furniture","room":"Outdoor","material":"Cast aluminum in antique bronze","price":2.99,"image":"/preview/antique-bronze-patio-table-reference.jpg","desc":"An openwork tabletop sits on four curved legs joined by a decorative stretcher. The center opening accommodates a patio umbrella. Includes one table. Digital download only. 48.23″ diameter × 28.35″ H · 2.17″ center opening · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const PATIO_LISTING=Object.freeze({"id":"antique-bronze-patio-dining-set","name":"Antique Bronze Patio Dining Set","era":"Traditional","category":"Furniture","room":"Outdoor","material":"Cast aluminum in antique bronze","price":4.99,"image":"/preview/antique-bronze-patio-dining-set-reference.jpg","desc":"A round cast-aluminum table and four matching armchairs in antique bronze. Place the full set or move each piece independently. Digital download only. Includes SketchUp, Blender, FBX, OBJ, GLB, DXF, transparent PNGs, STL and 3MF.","kind":"collection","members":[],"active":true});
const SOFA_ART=Object.freeze({
 [STORAGE_BUNDLE.image]:{local:true,filename:'black-steel-and-pine-storage-bundle-reference.jpg',size:349888},
 "/preview/acanthus-leaf-corbel-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_UQ","filename":"Acanthus_Leaf_Corbel_Reference.jpg","size":343235},
 "/preview/acanthus-leaf-corbel-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_UA","filename":"Acanthus_Leaf_Corbel_Views.jpg","size":302307},
 "/preview/acanthus-leaf-corbel-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Tw","filename":"Acanthus_Leaf_Corbel_CAD.jpg","size":460245},
 "/preview/textured-black-gooseneck-wall-sconce-reference.jpg":{"filename":"Textured_Black_Gooseneck_Wall_Sconce_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_fQ","size":243000},
 "/preview/textured-black-gooseneck-wall-sconce-views.jpg":{"filename":"Textured_Black_Gooseneck_Wall_Sconce_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_fg","size":238698},
 "/preview/textured-black-gooseneck-wall-sconce-cad.jpg":{"filename":"Textured_Black_Gooseneck_Wall_Sconce_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_fA","size":274086},
 "/preview/matte-white-outdoor-lantern-wall-sconce-reference.jpg":{"filename":"Matte_White_Outdoor_Lantern_Wall_Sconce_Multiview.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_ng","size":203711},
 "/preview/matte-white-outdoor-lantern-wall-sconce-views.jpg":{"filename":"Matte_White_Outdoor_Lantern_Wall_Sconce_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_nw","size":240646},
 "/preview/matte-white-outdoor-lantern-wall-sconce-cad.jpg":{"filename":"Matte_White_Outdoor_Lantern_Wall_Sconce_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_nA","size":356236},
 "/preview/black-bell-shade-wall-sconce-reference.jpg":{"filename":"Black_Bell_Shade_Wall_Sconce_Reference.jpg","size":180037,"file":"id:PVbe0j3d8MEAAAAAAAA_ug"},
 "/preview/black-bell-shade-wall-sconce-views.jpg":{"filename":"Black_Bell_Shade_Wall_Sconce_Views.jpg","size":213658,"file":"id:PVbe0j3d8MEAAAAAAAA_uQ"},
 "/preview/black-bell-shade-wall-sconce-cad.jpg":{"filename":"Black_Bell_Shade_Wall_Sconce_CAD.jpg","size":270520,"file":"id:PVbe0j3d8MEAAAAAAAA_uA"},
 "/preview/bronze-mission-outdoor-wall-sconce-reference.jpg":{"filename":"Bronze_Mission_Outdoor_Wall_Sconce_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_cA","size":274484},
 "/preview/bronze-mission-outdoor-wall-sconce-views.jpg":{"filename":"Bronze_Mission_Outdoor_Wall_Sconce_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_dQ","size":233550},
 "/preview/bronze-mission-outdoor-wall-sconce-cad.jpg":{"filename":"Bronze_Mission_Outdoor_Wall_Sconce_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_cQ","size":299696},
 "/preview/fluted-off-white-ceramic-pendant-lamp-reference.jpg":{"filename":"Fluted_Off_White_Ceramic_Pendant_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_SQ","size":221538},
 "/preview/fluted-off-white-ceramic-pendant-lamp-views.jpg":{"filename":"Fluted_Off_White_Ceramic_Pendant_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_Sw","size":210242},
 "/preview/fluted-off-white-ceramic-pendant-lamp-cad.jpg":{"filename":"Fluted_Off_White_Ceramic_Pendant_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_Sg","size":338809},
 "/preview/beige-ash-pendant-lamp-reference.jpg":{"filename":"Beige_Ash_Pendant_Lamp_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_Rw","size":258153},
 "/preview/beige-ash-pendant-lamp-views.jpg":{"filename":"Beige_Ash_Pendant_Lamp_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_TA","size":254568},
 "/preview/beige-ash-pendant-lamp-cad.jpg":{"filename":"Beige_Ash_Pendant_Lamp_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_SA","size":271341},
 // Fall back to the seven-view sheet if the local composite is unavailable.
 "/preview/wave-front-walnut-credenza-71-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_gA","filename":"Wave_Front_Walnut_Credenza_71_Reference.jpg","size":398105},
 "/preview/wave-front-walnut-credenza-71-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_gg","filename":"Wave_Front_Walnut_Credenza_71_Views.jpg","size":358384},
 "/preview/wave-front-walnut-credenza-71-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_gQ","filename":"Wave_Front_Walnut_Credenza_71_CAD.jpg","size":209423},
 "/preview/double-sided-walnut-bookcase-68-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_hw","filename":"Double_Sided_Walnut_Bookcase_68_Reference.jpg","size":244377},
 "/preview/double-sided-walnut-bookcase-68-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_hA","filename":"Double_Sided_Walnut_Bookcase_68_Views.jpg","size":334072},
 "/preview/double-sided-walnut-bookcase-68-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_hQ","filename":"Double_Sided_Walnut_Bookcase_68_CAD.jpg","size":260183},
 "/preview/black-steel-and-pine-bookcase-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_4w","filename":"Black_Steel_and_Pine_Bookcase_Reference.jpg","size":245680},
 "/preview/black-steel-and-pine-bookcase-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_5A","filename":"Black_Steel_and_Pine_Bookcase_Views.jpg","size":532446},
 "/preview/black-steel-and-pine-bookcase-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_4g","filename":"Black_Steel_and_Pine_Bookcase_CAD.jpg","size":411105},
 "/preview/cream-chaise-sectional-and-ottoman-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA__Q","filename":"Cream_Chaise_Sectional_and_Ottoman_Reference.jpg","size":390011},
 "/preview/honey-acacia-media-console-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_9Q","filename":"Honey_Acacia_Media_Console_Reference.jpg","size":367635},
 "/preview/cream-chaise-sectional-and-ottoman-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_-w","filename":"Cream_Chaise_Sectional_and_Ottoman_Views.jpg","size":242702},
 "/preview/honey-acacia-media-console-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_8g","filename":"Honey_Acacia_Media_Console_Views.jpg","size":604915},
 "/preview/cream-chaise-sectional-and-ottoman-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA__A","filename":"Cream_Chaise_Sectional_and_Ottoman_CAD.jpg","size":237563},
 "/preview/honey-acacia-media-console-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_8w","filename":"Honey_Acacia_Media_Console_CAD.jpg","size":102063},
 "/preview/black-steel-and-pine-media-console-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_6g","filename":"Black_Steel_and_Pine_Media_Console_Reference.jpg","size":528284},
 "/preview/black-steel-and-pine-media-console-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_7A","filename":"Black_Steel_and_Pine_Media_Console_Views.jpg","size":966843},
 "/preview/black-steel-and-pine-media-console-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_6w","filename":"Black_Steel_and_Pine_Media_Console_CAD.jpg","size":907172},
 "/preview/black-steel-and-pine-tv-console-with-shelving-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_7g","filename":"Black_Steel_and_Pine_TV_Console_with_Shelving_Reference.jpg","size":464224},
 "/preview/black-steel-and-pine-tv-console-with-shelving-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_8A","filename":"Black_Steel_and_Pine_TV_Console_with_Shelving_Views.jpg","size":844993},
 "/preview/black-steel-and-pine-tv-console-with-shelving-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_7w","filename":"Black_Steel_and_Pine_TV_Console_with_Shelving_CAD.jpg","size":959302},
 "/preview/narrow-black-steel-and-pine-bookcase-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_5g","filename":"Narrow_Black_Steel_and_Pine_Bookcase_Reference.jpg","size":230856},
 "/preview/narrow-black-steel-and-pine-bookcase-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_5w","filename":"Narrow_Black_Steel_and_Pine_Bookcase_Views.jpg","size":379596},
 "/preview/narrow-black-steel-and-pine-bookcase-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_6A","filename":"Narrow_Black_Steel_and_Pine_Bookcase_CAD.jpg","size":499709},
 "/preview/cement-track-arm-loveseat-62-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_qg","filename":"Cement_Track_Arm_Loveseat_62_Reference.jpg","size":399693},
 "/preview/cement-track-arm-loveseat-62-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_qw","filename":"Cement_Track_Arm_Loveseat_62_Views.jpg","size":282481},
 "/preview/cement-track-arm-loveseat-62-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_qA","filename":"Cement_Track_Arm_Loveseat_62_CAD.jpg","size":230441},
 "/preview/cement-track-arm-apartment-sofa-73-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_ow","filename":"Cement_Track_Arm_Apartment_Sofa_73_Reference.jpg","size":414825},
 "/preview/cement-track-arm-apartment-sofa-73-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_pQ","filename":"Cement_Track_Arm_Apartment_Sofa_73_Views.jpg","size":306356},
 "/preview/cement-track-arm-apartment-sofa-73-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_tA","filename":"Cement_Track_Arm_Apartment_Sofa_73_CAD.jpg","size":238482},
 "/preview/cement-track-arm-sofa-83-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_tQ","filename":"Cement_Track_Arm_Sofa_83_Reference.jpg","size":397251},
 "/preview/cement-track-arm-sofa-83-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_rg","filename":"Cement_Track_Arm_Sofa_83_Views.jpg","size":314500},
 "/preview/cement-track-arm-sofa-83-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_rA","filename":"Cement_Track_Arm_Sofa_83_CAD.jpg","size":233732},
 "/preview/cement-track-arm-sofa-93-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_sg","filename":"Cement_Track_Arm_Sofa_93_Reference.jpg","size":390284},
 "/preview/cement-track-arm-sofa-93-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_sQ","filename":"Cement_Track_Arm_Sofa_93_Views.jpg","size":330795},
 "/preview/cement-track-arm-sofa-93-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_rw","filename":"Cement_Track_Arm_Sofa_93_CAD.jpg","size":238293},
 "/preview/cement-track-arm-grande-sofa-105-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_pg","filename":"Cement_Track_Arm_Grande_Sofa_105_Reference.jpg","size":389648},
 "/preview/cement-track-arm-grande-sofa-105-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_qQ","filename":"Cement_Track_Arm_Grande_Sofa_105_Views.jpg","size":359819},
 "/preview/cement-track-arm-grande-sofa-105-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_pA","filename":"Cement_Track_Arm_Grande_Sofa_105_CAD.jpg","size":255536},
 "/preview/cement-track-arm-sofa-bundle-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_sw","filename":"Cement_Track_Arm_Sofa_Bundle_Reference.jpg","size":359628},
 "/preview/cement-track-arm-sofa-bundle-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_tg","filename":"Cement_Track_Arm_Sofa_Bundle_Views.jpg","size":1116648},
 "/preview/stepped-arch-pine-console-72-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_mQ","filename":"Stepped_Arch_Pine_Console_72_Reference.jpg","size":262608},
 "/preview/stepped-arch-pine-console-72-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_mA","filename":"Stepped_Arch_Pine_Console_72_Views.jpg","size":235809},
 "/preview/stepped-arch-pine-console-72-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_mw","filename":"Stepped_Arch_Pine_Console_72_CAD.jpg","size":208636},
 "/preview/white-stained-pine-bedside-table-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_wQ","filename":"White_Stained_Pine_Bedside_Table_Reference.jpg","size":206005},
 "/preview/white-stained-pine-bedside-table-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_ww","filename":"White_Stained_Pine_Bedside_Table_Views.jpg","size":70009},
 "/preview/white-stained-pine-bedside-table-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_wg","filename":"White_Stained_Pine_Bedside_Table_CAD.jpg","size":329040},
 "/preview/white-oval-mirror-dressing-table-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_xg","filename":"White_Oval_Mirror_Dressing_Table_Reference.jpg","size":205721},
 "/preview/white-oval-mirror-dressing-table-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_2w","filename":"White_Oval_Mirror_Dressing_Table_Views.jpg","size":73912},
 "/preview/white-oval-mirror-dressing-table-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_xQ","filename":"White_Oval_Mirror_Dressing_Table_CAD.jpg","size":477896},
 "/preview/curved-panel-oak-console-82-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_vQ","filename":"Curved_Panel_Oak_Console_82_Reference.jpg","size":284268},
 "/preview/curved-panel-oak-console-82-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_vg","filename":"Curved_Panel_Oak_Console_82_Views.jpg","size":263971},
 "/preview/curved-panel-oak-console-82-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_vw","filename":"Curved_Panel_Oak_Console_82_CAD.jpg","size":179427},
 "/preview/carved-mango-wood-media-console-82-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_dg","filename":"Carved_Mango_Wood_Media_Console_82_Views.jpg","size":438154},
 "/preview/carved-mango-wood-media-console-82-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_dg","filename":"Carved_Mango_Wood_Media_Console_82_Views.jpg","size":438154},
 "/preview/carved-mango-wood-media-console-82-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_cg","filename":"Carved_Mango_Wood_Media_Console_82_CAD.jpg","size":370061},
 "/preview/ash-tapered-dining-table-200cm-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_WA","filename":"Ash_Tapered_Dining_Table_200cm_Reference.jpg","size":165048},
 "/preview/ash-tapered-dining-table-200cm-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Ww","filename":"Ash_Tapered_Dining_Table_200cm_Views.jpg","size":202228},
 "/preview/ash-tapered-dining-table-200cm-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_WQ","filename":"Ash_Tapered_Dining_Table_200cm_CAD.jpg","size":167907},
 "/preview/ash-tapered-dining-table-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Eg","filename":"Ash_Tapered_Dining_Table_Reference.jpg","size":214611},
 "/preview/ash-tapered-dining-table-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Ew","filename":"Ash_Tapered_Dining_Table_Views.jpg","size":69785},
 "/preview/ash-tapered-dining-table-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_EQ","filename":"Ash_Tapered_Dining_Table_CAD.jpg","size":100549},
 "/preview/upholstered-ash-dining-chair-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_VA","filename":"Upholstered_Ash_Dining_Chair_Reference.jpg","size":447701},
 "/preview/upholstered-ash-dining-chair-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Wg","filename":"Upholstered_Ash_Dining_Chair_Views.jpg","size":356716},
 "/preview/upholstered-ash-dining-chair-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Uw","filename":"Upholstered_Ash_Dining_Chair_CAD.jpg","size":303000},
 "/preview/caramel-boucle-club-chair-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAABAAw","filename":"Caramel_Boucle_Club_Chair_MultiView.jpg","size":413602},
 "/preview/green-swivel-barrel-chair-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_-A","filename":"Green_Swivel_Barrel_Chair_Reference.jpg","size":357903},
 "/preview/black-high-back-swivel-chair-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_3g","filename":"Black_High_Back_Swivel_Chair_Reference.jpg","size":225598},
 "/preview/caramel-boucle-club-chair-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA__w","filename":"Caramel_Boucle_Club_Chair_Views.jpg","size":758516},
 "/preview/green-swivel-barrel-chair-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_9w","filename":"Green_Swivel_Barrel_Chair_Views.jpg","size":591432},
 "/preview/black-high-back-swivel-chair-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_4A","filename":"Black_High_Back_Swivel_Chair_Views.jpg","size":126435},
 "/preview/caramel-boucle-club-chair-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAABAAQ","filename":"Caramel_Boucle_Club_Chair_CAD.jpg","size":167990},
 "/preview/green-swivel-barrel-chair-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_9g","filename":"Green_Swivel_Barrel_Chair_CAD.jpg","size":175909},
 "/preview/black-high-back-swivel-chair-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_3w","filename":"Black_High_Back_Swivel_Chair_CAD.jpg","size":319662},
 "/preview/black-mesh-office-chair-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_2A","filename":"Black_Mesh_Office_Chair_Reference.jpg","size":222841},
 "/preview/black-mesh-office-chair-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_3A","filename":"Black_Mesh_Office_Chair_Views.jpg","size":153232},
 "/preview/black-mesh-office-chair-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_2Q","filename":"Black_Mesh_Office_Chair_CAD.jpg","size":313776},
 "/preview/curved-back-ash-dining-chair-reference.jpg":{"filename":"Curved_Back_Ash_Dining_Chair_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_Vw","size":211235},
 "/preview/curved-back-ash-dining-chair-views.jpg":{"filename":"Curved_Back_Ash_Dining_Chair_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_Vg","size":262511},
 "/preview/curved-back-ash-dining-chair-cad.jpg":{"filename":"Curved_Back_Ash_Dining_Chair_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_VQ","size":253476},
 "/preview/woven-rattan-outdoor-armchair-reference.jpg":{"filename":"Woven_Rattan_Outdoor_Armchair_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_eQ","size":609835},
 "/preview/woven-rattan-outdoor-armchair-views.jpg":{"filename":"Woven_Rattan_Outdoor_Armchair_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_eg","size":536919},
 "/preview/woven-rattan-outdoor-armchair-cad.jpg":{"filename":"Woven_Rattan_Outdoor_Armchair_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_eA","size":491545},
 "/preview/slatted-acacia-outdoor-reclining-chair-reference.jpg":{"filename":"Slatted_Acacia_Outdoor_Reclining_Chair_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_QQ","size":306803},
 "/preview/slatted-acacia-outdoor-reclining-chair-views.jpg":{"filename":"Slatted_Acacia_Outdoor_Reclining_Chair_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_RA","size":335179},
 "/preview/slatted-acacia-outdoor-reclining-chair-cad.jpg":{"filename":"Slatted_Acacia_Outdoor_Reclining_Chair_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA_Qg","size":286862},
 "/preview/eucalyptus-outdoor-dining-seating-set-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Pg","filename":"Eucalyptus_Outdoor_Dining_Seating_Set_Reference.jpg","size":423400},
 "/preview/eucalyptus-outdoor-dining-seating-set-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_QA","filename":"Eucalyptus_Outdoor_Dining_Seating_Set_Views.jpg","size":340046},
 "/preview/eucalyptus-outdoor-dining-seating-set-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Pw","filename":"Eucalyptus_Outdoor_Dining_Seating_Set_CAD.jpg","size":271034},
 "/preview/rectangular-slatted-eucalyptus-outdoor-dining-table-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Ow","filename":"Rectangular_Slatted_Eucalyptus_Outdoor_Dining_Table_Reference.jpg","size":295611},
 "/preview/rectangular-slatted-eucalyptus-outdoor-dining-table-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Og","filename":"Rectangular_Slatted_Eucalyptus_Outdoor_Dining_Table_Views.jpg","size":402996},
 "/preview/rectangular-slatted-eucalyptus-outdoor-dining-table-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_PA","filename":"Rectangular_Slatted_Eucalyptus_Outdoor_Dining_Table_CAD.jpg","size":323543},
 "/preview/round-slatted-eucalyptus-outdoor-dining-table-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Nw","filename":"Round_Slatted_Eucalyptus_Outdoor_Dining_Table_Reference.jpg","size":414881},
 "/preview/round-slatted-eucalyptus-outdoor-dining-table-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_OA","filename":"Round_Slatted_Eucalyptus_Outdoor_Dining_Table_Views.jpg","size":386011},
 "/preview/round-slatted-eucalyptus-outdoor-dining-table-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Ng","filename":"Round_Slatted_Eucalyptus_Outdoor_Dining_Table_CAD.jpg","size":316612},
 "/preview/diamond-back-eucalyptus-outdoor-armchair-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Mw","filename":"Diamond_Back_Eucalyptus_Armchair_Reference.jpg","size":308419},
 "/preview/diamond-back-eucalyptus-outdoor-armchair-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_NA","filename":"Diamond_Back_Eucalyptus_Armchair_Views.jpg","size":362337},
 "/preview/diamond-back-eucalyptus-outdoor-armchair-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Mg","filename":"Diamond_Back_Eucalyptus_Armchair_CAD.jpg","size":299246},
 "/preview/diamond-back-eucalyptus-outdoor-loveseat-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Lg","filename":"Diamond_Back_Eucalyptus_Loveseat_Reference.jpg","size":267442},
 "/preview/diamond-back-eucalyptus-outdoor-loveseat-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Lw","filename":"Diamond_Back_Eucalyptus_Loveseat_Views.jpg","size":338083},
 "/preview/diamond-back-eucalyptus-outdoor-loveseat-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_MA","filename":"Diamond_Back_Eucalyptus_Loveseat_CAD.jpg","size":287128},
 "/preview/round-pedestal-dining-table-black-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_FQ","filename":"Round_Pedestal_Dining_Table_Black_Reference.jpg","size":69673},"/preview/round-pedestal-dining-table-black-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Fg","filename":"Round_Pedestal_Dining_Table_Black_Views.jpg","size":129379},"/preview/round-pedestal-dining-table-black-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_GA","filename":"Round_Pedestal_Dining_Table_Black_CAD.jpg","size":54699},
 "/preview/stockholm-2025-pendant-lamp-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_DQ","filename":"STOCKHOLM_2025_Pendant_Lamp_Reference.jpg","size":441219},"/preview/stockholm-2025-pendant-lamp-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_EA","filename":"STOCKHOLM_2025_Pendant_Lamp_Views.jpg","size":405646},"/preview/stockholm-2025-pendant-lamp-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Dg","filename":"STOCKHOLM_2025_Pendant_Lamp_CAD.jpg","size":416323},
 "/preview/lauters-floor-lamp-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA--Q","filename":"LAUTERS_Floor_Lamp_Reference.jpg","size":306463},"/preview/lauters-floor-lamp-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA--g","filename":"LAUTERS_Floor_Lamp_Views.jpg","size":305483},"/preview/lauters-floor-lamp-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA--w","filename":"LAUTERS_Floor_Lamp_CAD.jpg","size":338050},
 "/preview/forsa-work-lamp-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-9g","filename":"FORSA_Work_Lamp_Reference.jpg","size":269263},"/preview/forsa-work-lamp-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-9w","filename":"FORSA_Work_Lamp_Views.jpg","size":240754},"/preview/forsa-work-lamp-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA--A","filename":"FORSA_Work_Lamp_CAD.jpg","size":244028},
 "/preview/gullsudare-pendant-shade-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-8w","filename":"GULLSUDARE_Pendant_Shade_Reference.jpg","size":312065},"/preview/gullsudare-pendant-shade-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-9A","filename":"GULLSUDARE_Pendant_Shade_Views.jpg","size":300549},"/preview/gullsudare-pendant-shade-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-8g","filename":"GULLSUDARE_Pendant_Shade_CAD.jpg","size":556359},
 "/preview/gray-beige-round-arm-sofa-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Gw","filename":"Gray_Beige_Round_Arm_Sofa_Reference.jpg","size":454886},"/preview/gray-beige-round-arm-sofa-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_Gg","filename":"Gray_Beige_Round_Arm_Sofa_Views.jpg","size":360111},"/preview/gray-beige-round-arm-sofa-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA_GQ","filename":"Gray_Beige_Round_Arm_Sofa_CAD.jpg","size":202053},
 "/preview/low-arm-sectional-with-chaise-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-7Q","filename":"Low_Arm_Sectional_Reference.jpg","size":301940},"/preview/low-arm-sectional-with-chaise-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-7g","filename":"Low_Arm_Sectional_Views.jpg","size":234327},"/preview/low-arm-sectional-with-chaise-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-8A","filename":"Low_Arm_Sectional_CAD.jpg","size":211864},
 "/preview/blue-velvet-chaise-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-xw","filename":"Blue_Velvet_Chaise_Reference.jpg","size":200055},"/preview/blue-velvet-chaise-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-yA","filename":"Blue_Velvet_Chaise_Views.jpg","size":195261},"/preview/blue-velvet-chaise-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-yQ","filename":"Blue_Velvet_Chaise_CAD.jpg","size":251936},"/preview/barley-twist-oak-newel-post-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-ww","filename":"Barley_Twist_Oak_Newel_Reference.jpg","size":324159},"/preview/barley-twist-oak-newel-post-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-xA","filename":"Barley_Twist_Oak_Newel_Views.jpg","size":304762},"/preview/barley-twist-oak-newel-post-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-xQ","filename":"Barley_Twist_Oak_Newel_CAD.jpg","size":271295},"/preview/flat-cap-oak-newel-post-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-wQ","filename":"Flat_Cap_Oak_Newel_Reference.jpg","size":364034},"/preview/flat-cap-oak-newel-post-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-vw","filename":"Flat_Cap_Oak_Newel_Views.jpg","size":331841},"/preview/flat-cap-oak-newel-post-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-wA","filename":"Flat_Cap_Oak_Newel_CAD.jpg","size":235381},"/preview/red-oak-box-newel-post-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-vQ","filename":"Red_Oak_Box_Newel_Reference.jpg","size":323058},"/preview/red-oak-box-newel-post-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-vA","filename":"Red_Oak_Box_Newel_Views.jpg","size":295664},"/preview/red-oak-box-newel-post-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-uw","filename":"Red_Oak_Box_Newel_CAD.jpg","size":231279},"/preview/chestnut-chesterfield-armchair-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-rA","filename":"Chestnut_Chesterfield_Armchair_Reference.jpg","size":275776},"/preview/chestnut-chesterfield-armchair-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-rQ","filename":"Chestnut_Chesterfield_Armchair_Views.jpg","size":215701},"/preview/chestnut-chesterfield-armchair-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-rg","filename":"Chestnut_Chesterfield_Armchair_CAD.jpg","size":278481},"/preview/chestnut-chesterfield-loveseat-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-rw","filename":"Chestnut_Chesterfield_Loveseat_Reference.jpg","size":249018},"/preview/chestnut-chesterfield-loveseat-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-sg","filename":"Chestnut_Chesterfield_Loveseat_Views.jpg","size":207963},"/preview/chestnut-chesterfield-loveseat-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-sQ","filename":"Chestnut_Chesterfield_Loveseat_CAD.jpg","size":252649},"/preview/chestnut-chesterfield-sofa-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-tQ","filename":"Chestnut_Chesterfield_Sofa_Reference.jpg","size":228321},"/preview/chestnut-chesterfield-sofa-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-uQ","filename":"Chestnut_Chesterfield_Sofa_Views.jpg","size":191758},"/preview/chestnut-chesterfield-sofa-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-ug","filename":"Chestnut_Chesterfield_Sofa_CAD.jpg","size":218109},"/preview/chestnut-chesterfield-set-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-tg","filename":"Chestnut_Chesterfield_Set_Reference.jpg","size":263291},"/preview/chestnut-chesterfield-set-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-tw","filename":"Chestnut_Chesterfield_Set_Views.jpg","size":286682},"/preview/chestnut-chesterfield-set-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-uA","filename":"Chestnut_Chesterfield_Set_CAD.jpg","size":375669},"/preview/ball-top-newel-post-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-mA","filename":"Ball_Top_Newel_Reference.jpg","size":305494},"/preview/ball-top-newel-post-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-mQ","filename":"Ball_Top_Newel_Views.jpg","size":228608},"/preview/ball-top-newel-post-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-mw","filename":"Ball_Top_Newel_CAD.jpg","size":222413},"/preview/corinthian-leaf-capital-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-lA","filename":"Corinthian_Leaf_Reference.jpg","size":271206},"/preview/corinthian-leaf-capital-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-lQ","filename":"Corinthian_Leaf_Views.jpg","size":248238},"/preview/corinthian-leaf-capital-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-lg","filename":"Corinthian_Leaf_CAD.jpg","size":449250},"/preview/cherry-slat-bookcase-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-kQ","filename":"Cherry_Slat_Reference.jpg","size":378232},"/preview/cherry-slat-bookcase-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-kw","filename":"Cherry_Slat_Views.jpg","size":351501},"/preview/cherry-slat-bookcase-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-kg","filename":"Cherry_Slat_CAD.jpg","size":284011},"/preview/double-scroll-corbel-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-jQ","filename":"Double_Scroll_Reference.jpg","size":234012},"/preview/double-scroll-corbel-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-jw","filename":"Double_Scroll_Views.jpg","size":217566},"/preview/double-scroll-corbel-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-jg","filename":"Double_Scroll_CAD.jpg","size":350956},"/preview/staggered-grid-bookcase-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-ig","filename":"Staggered_Grid_Reference.jpg","size":456513},"/preview/staggered-grid-bookcase-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-iA","filename":"Staggered_Grid_Views.jpg","size":348866},"/preview/staggered-grid-bookcase-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-iQ","filename":"Staggered_Grid_CAD.jpg","size":276244},"/preview/eight-bay-walnut-bookcase-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-hA","filename":"Eight_Bay_Reference.jpg","size":430313},"/preview/eight-bay-walnut-bookcase-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-hg","filename":"Eight_Bay_Views.jpg","size":370091},"/preview/eight-bay-walnut-bookcase-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-hQ","filename":"Eight_Bay_CAD.jpg","size":203291},"/preview/oval-scroll-cartouche-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-gA","filename":"Oval_Cartouche_Reference.jpg","size":354595},"/preview/oval-scroll-cartouche-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-gg","filename":"Oval_Cartouche_Views.jpg","size":297497},"/preview/oval-scroll-cartouche-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-gQ","filename":"Oval_Cartouche_CAD.jpg","size":390711},"/preview/carved-scroll-pilaster-capital-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-fA","filename":"Scroll_Capital_Reference.jpg","size":340979},"/preview/carved-scroll-pilaster-capital-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-ew","filename":"Scroll_Capital_Views.jpg","size":277694},"/preview/carved-scroll-pilaster-capital-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-fQ","filename":"Scroll_Capital_CAD.jpg","size":391597},"/preview/lyncohome-walnut-lift-top-coffee-table-reference.jpg":{"filename":"Lyncohome_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9-w","size":376562},"/preview/lyncohome-walnut-lift-top-coffee-table-closed-views.jpg":{"filename":"Lyncohome_Closed_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9-A","size":318063},"/preview/lyncohome-walnut-lift-top-coffee-table-open-views.jpg":{"filename":"Lyncohome_Open_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9-g","size":373891},"/preview/lyncohome-walnut-lift-top-coffee-table-closed-cad.jpg":{"filename":"Lyncohome_Closed_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA99w","size":210291},"/preview/lyncohome-walnut-lift-top-coffee-table-open-cad.jpg":{"filename":"Lyncohome_Open_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9-Q","size":243563},"/preview/geometric-half-moon-bookcase-set-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-WQ","filename":"Half_Moon_Reference.jpg","size":386314},"/preview/geometric-half-moon-bookcase-set-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-Uw","filename":"Half_Moon_Views.jpg","size":303763},"/preview/geometric-half-moon-bookcase-set-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-VA","filename":"Half_Moon_CAD.jpg","size":302497},"/preview/tree-bookcase-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA98Q","filename":"Tree_Bookcase_Reference.jpg","size":316243},"/preview/tree-bookcase-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA98w","filename":"Tree_Bookcase_Views.jpg","size":319411},"/preview/tree-bookcase-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA98g","filename":"Tree_Bookcase_CAD.jpg","size":245990},"/preview/spool-201-202-outdoor-set.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA98A","size":381368,"filename":"Spool_201_202_Set.jpg"},"/preview/spool-201-outdoor-lounge-chair-revb-reference.jpg":{"filename":"Spool_201_RevB_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA96A","size":346118},"/preview/spool-201-outdoor-lounge-chair-revb-views.jpg":{"filename":"Spool_201_RevB_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA95w","size":354103},"/preview/spool-201-outdoor-lounge-chair-revb-cad.jpg":{"filename":"Spool_201_RevB_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA96Q","size":350310},"/preview/spool-202-outdoor-sofa-reference.jpg":{"filename":"Spool_202_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA95Q","size":379442},"/preview/spool-202-outdoor-sofa-views.jpg":{"filename":"Spool_202_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA95A","size":306431},"/preview/spool-202-outdoor-sofa-cad.jpg":{"filename":"Spool_202_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA94w","size":363932},"/preview/antinomia-dining-table-reference.jpg":{"filename":"Antinomia_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA94Q","size":414015},"/preview/antinomia-dining-table-views.jpg":{"filename":"Antinomia_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA93w","size":322241},"/preview/antinomia-dining-table-cad.jpg":{"filename":"Antinomia_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA94A","size":222109},"/preview/carver-round-nero-dining-table-reference.jpg":{"filename":"Carver_Round_Nero_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9zg","size":284806},"/preview/carver-round-nero-dining-table-views.jpg":{"filename":"Carver_Round_Nero_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9xw","size":260236},"/preview/carver-round-nero-dining-table-cad.jpg":{"filename":"Carver_Round_Nero_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9zQ","size":246380},"/preview/carver-round-teak-dining-table-reference.jpg":{"filename":"Carver_Round_Teak_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9ww","size":319921},"/preview/carver-round-teak-dining-table-views.jpg":{"filename":"Carver_Round_Teak_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9xQ","size":312079},"/preview/carver-round-teak-dining-table-cad.jpg":{"filename":"Carver_Round_Teak_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9xA","size":279618},"/preview/corvus-oval-dining-table-reference.jpg":{"filename":"Corvus_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9yQ","size":319106},"/preview/corvus-oval-dining-table-views.jpg":{"filename":"Corvus_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9yw","size":295072},"/preview/corvus-oval-dining-table-cad.jpg":{"filename":"Corvus_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9yA","size":271036},"/preview/flows-3-seater-outdoor-sofa-reference.jpg":{"filename":"Flows_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9wQ","size":367335},"/preview/flows-3-seater-outdoor-sofa-views.jpg":{"filename":"Flows_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9wg","size":302343},"/preview/flows-3-seater-outdoor-sofa-cad.jpg":{"filename":"Flows_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9wA","size":246411},"/preview/antique-bronze-patio-table-reference.jpg":{"filename":"Antique_Bronze_Patio_Table_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9uA","size":785346},"/preview/antique-bronze-patio-table-views.jpg":{"filename":"Antique_Bronze_Patio_Table_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9uQ","size":711507},"/preview/antique-bronze-patio-table-cad.jpg":{"filename":"Antique_Bronze_Patio_Table_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9ug","size":617175},"/preview/antique-bronze-patio-chair-reference.jpg":{"filename":"Antique_Bronze_Patio_Chair_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9tA","size":545642},"/preview/antique-bronze-patio-chair-views.jpg":{"filename":"Antique_Bronze_Patio_Chair_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9tQ","size":579358},"/preview/antique-bronze-patio-chair-cad.jpg":{"filename":"Antique_Bronze_Patio_Chair_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9tg","size":627245},"/preview/antique-bronze-patio-dining-set-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA9sQ","size":926138,"filename":"Antique_Bronze_Patio_Dining_Set_Reference.jpg"},"/preview/antique-bronze-patio-dining-set-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA9sA","size":823619,"filename":"Antique_Bronze_Patio_Dining_Set_Views.jpg"},"/preview/antique-bronze-patio-dining-set-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA9rg","size":731341,"filename":"Antique_Bronze_Patio_Dining_Set_CAD.jpg"},[CARAMEL_LISTING.image]:CARAMEL_REFERENCE,'/preview/caramel-tufted-mid-century-armchair-views.jpg':CARAMEL_VIEWS,'/preview/caramel-tufted-mid-century-armchair-cad.jpg':CARAMEL_CAD,[EXECUTIVE_LISTING.image]:EXECUTIVE_REFERENCE,'/preview/black-quilted-executive-chair-views.jpg':EXECUTIVE_VIEWS,'/preview/black-quilted-executive-chair-cad.jpg':EXECUTIVE_CAD,[SECTIONAL_LISTING.image]:SECTIONAL_REFERENCE,'/preview/stone-gray-cloud-sectional-views.jpg':SECTIONAL_VIEWS,'/preview/stone-gray-cloud-sectional-cad.jpg':SECTIONAL_CAD,[TUFTED_LISTING.image]:TUFTED_REFERENCE,'/preview/cognac-tufted-sofa-views.jpg':TUFTED_VIEWS,'/preview/cognac-tufted-sofa-cad.jpg':TUFTED_CAD,[SOFA_LISTING.image]:SOFA_PREVIEW,'/preview/cognac-sofa.jpg':SOFA_PREVIEW,'/preview/cognac-sofa-views.jpg':SOFA_VIEWS_PREVIEW,'/preview/cognac-sofa-cad.jpg':SOFA_CAD_PREVIEW});
const CLUB_LISTING=Object.freeze({"id":"cognac-leather-rolled-arm-club-chair","name":"Cognac Leather Rolled-Arm Club Chair","era":"Traditional","category":"Furniture","room":"Living Room","material":"Cognac leather, antique brass and dark walnut","price":2.99,"image":"/preview/cognac-club-chair.jpg","desc":"A deep leather club chair with pleated rolled arms, brass nailhead trim and turned walnut feet. The 104.6 MB ZIP includes SketchUp (.skp), Blender (.blend), FBX, OBJ with MTL and textures, a four-view DXF in inches, five transparent 2400 × 2400 PNGs and full-size STL and 3MF files in millimeters. Overall size 40″ W × 37″ D × 38″ H.","kind":"collection","members":[],"active":true});
const CANE_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9PQ","filename":"Victorian_Cane_Back_Armchair_Reference.jpg","size":1076884});
const CANE_LISTING=Object.freeze({"id":"victorian-cane-back-armchair","name":"Victorian Cane-Back Armchair","era":"Victorian","category":"Furniture","room":"Living Room","material":"Carved walnut, cane and linen","price":2.99,"image":"/preview/victorian-cane-back-armchair-v2.jpg","desc":"Carved legs, a scalloped crest and an open cane back. Plan the footprint in CAD, place the chair in a rendering or use a transparent PNG in a concept collage. The 68.9 MB ZIP includes SketchUp, Blender, FBX for Cinema 4D, OBJ with materials and textures, four DXF views, five PNG views and full-size STL and 3MF files. Approx. 26.3″ wide × 27.4″ deep × 41″ high. Check the fine weave before printing at miniature scale.","kind":"collection","members":[],"active":true});
const BENTWOOD_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9hw","filename":"Dark_Mahogany_Bentwood_Chair_Storefront.jpg","size":444690});
const BENTWOOD_REAR_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9hg","filename":"Dark_Mahogany_Bentwood_Chair_Rear_Preview.jpg","size":393081});
const BENTWOOD_CAD_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9hA","filename":"Dark_Mahogany_Bentwood_Chair_CAD_Preview.png","size":269492});
const BENTWOOD_LISTING=Object.freeze({"id":"dark-mahogany-bentwood-chair","name":"Dark Mahogany Bentwood Chair","era":"Traditional","category":"Furniture","room":"Dining","material":"Dark mahogany-stained wood","price":2.99,"image":"/preview/dark-mahogany-bentwood-chair-v2.jpg","desc":"A classic bentwood chair with a double-loop backrest, recessed round wooden seat, rich woodgrain and a continuous curved under-seat support. The 31.7 MB ZIP includes SketchUp, Blender, FBX, OBJ with MTL and texture, a four-view scaled DXF, five transparent PNGs, STL and 3MF models, and setup notes. Overall size 16.5″ W × 20″ D × 35″ H.","kind":"collection","members":[],"active":true});
const BENTWOOD_LEGACY_URL='/preview/dark-mahogany-bentwood-chair.jpg',BENTWOOD_REAR_URL='/preview/dark-mahogany-bentwood-chair-rear.jpg',BENTWOOD_CAD_URL='/preview/dark-mahogany-bentwood-chair-cad.png';
const PRODUCTS=Object.freeze({
  "textured-black-gooseneck-wall-sconce":{"id":"textured-black-gooseneck-wall-sconce","name":"Textured Black Gooseneck Wall Sconce","price":"price_1UstwPCHLflCsYNHEnGuLEvE","amount":299,"currency":"usd","files":[{"filename":"Textured_Black_Gooseneck_Wall_Sconce_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA_fw","size":9891704}]},
  "matte-white-outdoor-lantern-wall-sconce":{"id":"matte-white-outdoor-lantern-wall-sconce","name":"Matte White Outdoor Lantern Wall Sconce","price":"price_1Usv5hCHLflCsYNHDcd7zDBA","amount":299,"currency":"usd","files":[{"filename":"Matte_White_Outdoor_Lantern_Wall_Sconce_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA_oA","size":10367620}]},
  "black-bell-shade-wall-sconce":{"id":"black-bell-shade-wall-sconce","name":"Black Bell Shade Wall Sconce","price":"price_1UsvLiCHLflCsYNHPFw9DNqG","amount":299,"currency":"usd","files":[{"filename":"Black_Bell_Shade_Wall_Sconce_DDS.zip","size":9822262,"file":"id:PVbe0j3d8MEAAAAAAAA_uw"}]},
  "bronze-mission-outdoor-wall-sconce":{"id":"bronze-mission-outdoor-wall-sconce","name":"Bronze Mission Outdoor Wall Sconce","price":"price_1UstcQCHLflCsYNHZbxmuCCz","amount":299,"currency":"usd","files":[{"filename":"Bronze_Mission_Outdoor_Wall_Sconce_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA_dA","size":6522516}]},
  "fluted-off-white-ceramic-pendant-lamp":{"id":"fluted-off-white-ceramic-pendant-lamp","name":"Fluted Off-White Ceramic Pendant Lamp","price":"price_1UsS8XCHLflCsYNHlHvoO41l","amount":299,"currency":"usd","files":[{"filename":"Fluted_Off_White_Ceramic_Pendant_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA_TQ","size":15240741}]},
  "beige-ash-pendant-lamp":{"id":"beige-ash-pendant-lamp","name":"Beige & Ash Pendant Lamp","price":"price_1UsS7BCHLflCsYNHhxqJrhsD","amount":299,"currency":"usd","files":[{"filename":"Beige_Ash_Pendant_Lamp_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA_Tg","size":32387556}]},
  "wave-front-walnut-credenza-71":{"id":"wave-front-walnut-credenza-71","name":"71″ Wave Front Walnut Credenza","price":"price_1UsuPqCHLflCsYNHAMI1e9hA","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_gw","filename":"Wave_Front_Walnut_Credenza_71_DDS.zip","size":49993873}]},
  "double-sided-walnut-bookcase-68":{"id":"double-sided-walnut-bookcase-68","name":"68″ Double-Sided Walnut Bookcase","price":"price_1Usuz5CHLflCsYNHsqU8kKWv","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_hg","filename":"Double_Sided_Walnut_Bookcase_68_DDS.zip","size":46068195}]},
  "black-steel-and-pine-bookcase":{"id":"black-steel-and-pine-bookcase","name":"Black Steel and Pine Bookcase","price":"price_1UtCwqCHLflCsYNHeFsfbz7o","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_5Q","filename":"Black_Steel_and_Pine_Bookcase_DDS.zip","size":31093460}]},
  "cream-chaise-sectional-and-ottoman":{"id":"cream-chaise-sectional-and-ottoman","name":"Cream Chaise Sectional and Ottoman","price":"price_1UtGzuCHLflCsYNHHkmAWFyl","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA__g","filename":"Cream_Chaise_Sectional_and_Ottoman_DDS.zip","size":46592885}]},
  "honey-acacia-media-console":{"id":"honey-acacia-media-console","name":"Honey Acacia Media Console","price":"price_1UtG6tCHLflCsYNH0yoDMsyZ","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_9A","filename":"Honey_Acacia_Media_Console_DDS.zip","size":36323993}]},
  "black-steel-and-pine-media-console":{"id":"black-steel-and-pine-media-console","name":"Black Steel and Pine Media Console","price":"price_1UtDgPCHLflCsYNHITWCSHce","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_7Q","filename":"Black_Steel_and_Pine_Media_Console_DDS.zip","size":46196119}]},
  "black-steel-and-pine-tv-console-with-shelving":{"id":"black-steel-and-pine-tv-console-with-shelving","name":"Black Steel and Pine TV Console with Shelving","price":"price_1UtErACHLflCsYNHyHck8gfe","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_8Q","filename":"Black_Steel_and_Pine_TV_Console_with_Shelving_DDS.zip","size":67128740}]},
  "narrow-black-steel-and-pine-bookcase":{"id":"narrow-black-steel-and-pine-bookcase","name":"Narrow Black Steel and Pine Bookcase","price":"price_1UtDJ1CHLflCsYNHIctCW7PW","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_6Q","filename":"Narrow_Black_Steel_and_Pine_Bookcase_DDS.zip","size":26519665}]},
  "cement-track-arm-loveseat-62":{"id":"cement-track-arm-loveseat-62","name":"62″ Cement Track Arm Loveseat","price":"price_1Usv9FCHLflCsYNHKeF9qH1A","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_og","filename":"Cement_Track_Arm_Loveseat_62_DDS.zip","size":41645731}]},
  "cement-track-arm-apartment-sofa-73":{"id":"cement-track-arm-apartment-sofa-73","name":"73″ Cement Track Arm Apartment Sofa","price":"price_1Usv9ICHLflCsYNHbSTlibzV","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_oQ","filename":"Cement_Track_Arm_Apartment_Sofa_73_DDS.zip","size":42756606}]},
  "cement-track-arm-sofa-83":{"id":"cement-track-arm-sofa-83","name":"83″ Cement Track Arm Sofa","price":"price_1Usv9ICHLflCsYNHkrXJCFr9","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_rQ","filename":"Cement_Track_Arm_Sofa_83_DDS.zip","size":43813335}]},
  "cement-track-arm-sofa-93":{"id":"cement-track-arm-sofa-93","name":"93″ Cement Track Arm Sofa","price":"price_1Usv9JCHLflCsYNH0wwiAhQI","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_sA","filename":"Cement_Track_Arm_Sofa_93_DDS.zip","size":44906136}]},
  "cement-track-arm-grande-sofa-105":{"id":"cement-track-arm-grande-sofa-105","name":"105″ Cement Track Arm Grande Sofa","price":"price_1Usv9KCHLflCsYNHT7y0hfXf","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_pw","filename":"Cement_Track_Arm_Grande_Sofa_105_DDS.zip","size":52311835}]},
  "cement-track-arm-sofa-bundle":{"id":"cement-track-arm-sofa-bundle","name":"Cement Track Arm Sofa Bundle","price":"price_1UsvECCHLflCsYNHbpoub0XN","amount":999,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_og","filename":"Cement_Track_Arm_Loveseat_62_DDS.zip","size":41645731},{"file":"id:PVbe0j3d8MEAAAAAAAA_oQ","filename":"Cement_Track_Arm_Apartment_Sofa_73_DDS.zip","size":42756606},{"file":"id:PVbe0j3d8MEAAAAAAAA_rQ","filename":"Cement_Track_Arm_Sofa_83_DDS.zip","size":43813335},{"file":"id:PVbe0j3d8MEAAAAAAAA_sA","filename":"Cement_Track_Arm_Sofa_93_DDS.zip","size":44906136},{"file":"id:PVbe0j3d8MEAAAAAAAA_pw","filename":"Cement_Track_Arm_Grande_Sofa_105_DDS.zip","size":52311835}]},
  "stepped-arch-pine-console-72":{"id":"stepped-arch-pine-console-72","name":"72″ Stepped Arch Pine Console Table","price":"price_1Usv3hCHLflCsYNHwxakf1TE","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_mg","filename":"Stepped_Arch_Pine_Console_72_DDS.zip","size":10644854}]},
  "white-stained-pine-bedside-table":{"id":"white-stained-pine-bedside-table","name":"White-Stained Pine Bedside Table","price":"price_1Ut9XOCHLflCsYNHmI1NHzZX","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_xA","filename":"White_Stained_Pine_Bedside_Table_DDS.zip","size":15979730}]},
  "white-oval-mirror-dressing-table":{"id":"white-oval-mirror-dressing-table","name":"White Dressing Table with Oval Mirror","price":"price_1Ut9e2CHLflCsYNHVddx0NEq","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_2g","filename":"White_Oval_Mirror_Dressing_Table_DDS.zip","size":9191986}]},
  "curved-panel-oak-console-82":{"id":"curved-panel-oak-console-82","name":"82″ Curved Panel Oak Console Table","price":"price_1UsvX4CHLflCsYNHpGs52sBg","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_wA","filename":"Curved_Panel_Oak_Console_82_DDS.zip","size":15885679}]},
  "carved-mango-wood-media-console-82":{"id":"carved-mango-wood-media-console-82","name":"82″ Carved Mango Wood Media Console","price":"price_1UstcbCHLflCsYNHvNpNRDHm","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_dw","filename":"Carved_Mango_Wood_Media_Console_82_DDS.zip","size":44420116}]},
  "ash-tapered-dining-table-200cm":{"id":"ash-tapered-dining-table-200cm","name":"Ash Tapered Dining Table — 200 cm","price":"price_1UssgzCHLflCsYNHCwHFUHZr","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_XA","filename":"Ash_Tapered_Dining_Table_200cm_DDS.zip","size":21078447}]},
  "ash-tapered-dining-table":{"id":"ash-tapered-dining-table","name":"Ash Tapered Dining Table","price":"price_1UsRARCHLflCsYNH1pWHl9y4","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_Rg","filename":"Ash_Tapered_Dining_Table_Customer.zip","size":15069440}]},
  "upholstered-ash-dining-chair":{"id":"upholstered-ash-dining-chair","name":"Upholstered Ash Dining Chair","price":"price_1Ussg6CHLflCsYNH0CrpPcf4","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_XQ","filename":"Upholstered_Ash_Dining_Chair_DDS.zip","size":30994015}]},
  "caramel-boucle-club-chair":{"id":"caramel-boucle-club-chair","name":"Caramel Bouclé Club Chair","price":"price_1UtHQuCHLflCsYNHNbp433sq","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAABAAg","filename":"Caramel_Boucle_Club_Chair_DDS.zip","size":37581407}]},
  "green-swivel-barrel-chair":{"id":"green-swivel-barrel-chair","name":"Green Swivel Barrel Chair","price":"price_1UtGvyCHLflCsYNHAGuQIp5p","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_-g","filename":"Green_Swivel_Barrel_Chair_Rev4_DDS.zip","size":30909645}]},
  "black-high-back-swivel-chair":{"id":"black-high-back-swivel-chair","name":"Black High-Back Swivel Chair","price":"price_1UtACuCHLflCsYNHfKEaGvxJ","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_4Q","filename":"Black_High_Back_Swivel_Chair_DDS.zip","size":34188766}]},
  "black-mesh-office-chair":{"id":"black-mesh-office-chair","name":"Black Mesh Office Chair","price":"price_1Ut9ggCHLflCsYNHR5vBkIvM","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_3Q","filename":"Black_Mesh_Office_Chair_DDS.zip","size":35167702}]},
  "curved-back-ash-dining-chair":{"id":"curved-back-ash-dining-chair","name":"Curved-Back Ash Dining Chair","price":"price_1UssgBCHLflCsYNHMLv8SgMb","amount":299,"currency":"usd","files":[{"filename":"Curved_Back_Ash_Dining_Chair_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA_Xg","size":22057126}]},
  "woven-rattan-outdoor-armchair":{"id":"woven-rattan-outdoor-armchair","name":"Woven Rattan Outdoor Armchair","price":"price_1UstlECHLflCsYNHGxRlm9yU","amount":299,"currency":"usd","files":[{"filename":"Woven_Rattan_Outdoor_Armchair_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA_ew","size":63932570}]},
  "slatted-acacia-outdoor-reclining-chair":{"id":"slatted-acacia-outdoor-reclining-chair","name":"Slatted Acacia Outdoor Reclining Chair","price":"price_1UsQjnCHLflCsYNHXPWJoPQZ","amount":299,"currency":"usd","files":[{"filename":"Slatted_Acacia_Outdoor_Reclining_Chair_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA_RQ","size":29503582}]},
  "ash-dining-set":{"id":"ash-dining-set","name":"Ash Dining Set","price":"price_1UssofCHLflCsYNHWTXJiFa3","amount":799,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_Rg","filename":"Ash_Tapered_Dining_Table_Customer.zip","size":15069440},{"file":"id:PVbe0j3d8MEAAAAAAAA_XA","filename":"Ash_Tapered_Dining_Table_200cm_DDS.zip","size":21078447},{"file":"id:PVbe0j3d8MEAAAAAAAA_Xg","filename":"Curved_Back_Ash_Dining_Chair_DDS.zip","size":22057126},{"file":"id:PVbe0j3d8MEAAAAAAAA_XQ","filename":"Upholstered_Ash_Dining_Chair_DDS.zip","size":30994015}]},
  "black-steel-and-pine-storage-bundle":{"id":"black-steel-and-pine-storage-bundle","name":"Black Steel and Pine Storage Bundle","price":"price_1UtF7RCHLflCsYNHwtmheskU","amount":999,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_5Q","filename":"Black_Steel_and_Pine_Bookcase_DDS.zip","size":31093460},{"file":"id:PVbe0j3d8MEAAAAAAAA_6Q","filename":"Narrow_Black_Steel_and_Pine_Bookcase_DDS.zip","size":26519665},{"file":"id:PVbe0j3d8MEAAAAAAAA_7Q","filename":"Black_Steel_and_Pine_Media_Console_DDS.zip","size":46196119},{"file":"id:PVbe0j3d8MEAAAAAAAA_8Q","filename":"Black_Steel_and_Pine_TV_Console_with_Shelving_DDS.zip","size":67128740}]},
  "eucalyptus-outdoor-dining-seating-set":{"id":"eucalyptus-outdoor-dining-seating-set","name":"Eucalyptus Outdoor Dining & Seating Set","price":"price_1UsQGLCHLflCsYNHKluVCeim","amount":1000,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_NQ","filename":"Diamond_Back_Eucalyptus_Armchair_DDS.zip","size":25985395},{"file":"id:PVbe0j3d8MEAAAAAAAA_MQ","filename":"Diamond_Back_Eucalyptus_Loveseat_DDS.zip","size":25266712},{"file":"id:PVbe0j3d8MEAAAAAAAA_OQ","filename":"Round_Slatted_Eucalyptus_Outdoor_Dining_Table_DDS.zip","size":33106706},{"file":"id:PVbe0j3d8MEAAAAAAAA_PQ","filename":"Rectangular_Slatted_Eucalyptus_Outdoor_Dining_Table_DDS.zip","size":26707134}]},
  "rectangular-slatted-eucalyptus-outdoor-dining-table":{"id":"rectangular-slatted-eucalyptus-outdoor-dining-table","name":"Rectangular Slatted Eucalyptus Outdoor Dining Table","price":"price_1UsQ32CHLflCsYNHfwHxU9AI","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_PQ","filename":"Rectangular_Slatted_Eucalyptus_Outdoor_Dining_Table_DDS.zip","size":26707134}]},
  "round-slatted-eucalyptus-outdoor-dining-table":{"id":"round-slatted-eucalyptus-outdoor-dining-table","name":"Round Slatted Eucalyptus Outdoor Dining Table","price":"price_1UsPpSCHLflCsYNH1CbyaZl7","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_OQ","filename":"Round_Slatted_Eucalyptus_Outdoor_Dining_Table_DDS.zip","size":33106706}]},
  "diamond-back-eucalyptus-outdoor-armchair":{"id":"diamond-back-eucalyptus-outdoor-armchair","name":"Diamond-Back Eucalyptus Outdoor Armchair","price":"price_1UsPf5CHLflCsYNHkbCYne6N","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_NQ","filename":"Diamond_Back_Eucalyptus_Armchair_DDS.zip","size":25985395}]},
  "diamond-back-eucalyptus-outdoor-loveseat":{"id":"diamond-back-eucalyptus-outdoor-loveseat","name":"Diamond-Back Eucalyptus Outdoor Loveseat","price":"price_1UsPcWCHLflCsYNHZJteJR6Y","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_MQ","filename":"Diamond_Back_Eucalyptus_Loveseat_DDS.zip","size":25266712}]},
  "round-pedestal-dining-table-black":{"id":"round-pedestal-dining-table-black","name":"Round Pedestal Dining Table — Black","price":"price_1UsPFWCHLflCsYNHJQyxsXVH","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_Fw","filename":"Round_Pedestal_Dining_Table_Black_Native_DDS.zip","size":15454690}]},
  "chestnut-chesterfield-armchair":{"id":"chestnut-chesterfield-armchair","name":"Chestnut Chesterfield Armchair","price":"price_1UrTKhCHLflCsYNHFvH9nrp2","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-sA","filename":"Chestnut_Chesterfield_Armchair_DDS.zip","size":39636145}]},
  "chestnut-chesterfield-loveseat":{"id":"chestnut-chesterfield-loveseat","name":"Chestnut Chesterfield Loveseat","price":"price_1UrTKmCHLflCsYNHDI57JwFF","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-sw","filename":"Chestnut_Chesterfield_Loveseat_DDS.zip","size":33884793}]},
  "stockholm-2025-pendant-lamp":{"id":"stockholm-2025-pendant-lamp","name":"STOCKHOLM 2025 Glass & Brass Pendant Lamp","price":"price_1UsCJBCHLflCsYNHb5uoMV83","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_Dw","filename":"STOCKHOLM_2025_Pendant_Lamp_DDS.zip","size":39814844}]},
  "lauters-floor-lamp":{"id":"lauters-floor-lamp","name":"LAUTERS Ash & White Floor Lamp","price":"price_1UsBw1CHLflCsYNHxYPYMoci","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-_A","filename":"LAUTERS_Floor_Lamp_DDS.zip","size":36191784}]},
  "forsa-work-lamp":{"id":"forsa-work-lamp","name":"FORSÅ Nickel-Plated Work Lamp","price":"price_1UsB6yCHLflCsYNHQJyndupj","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-9Q","filename":"FORSA_Work_Lamp_DDS.zip","size":24902019}]},
  "gullsudare-pendant-shade":{"id":"gullsudare-pendant-shade","name":"GULLSUDARE Rice Paper Pendant Shade","price":"price_1UrszSCHLflCsYNHKJsnk4rW","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-8Q","filename":"GULLSUDARE_Pendant_Shade_DDS.zip","size":78322913}]},
  "gray-beige-round-arm-sofa":{"id":"gray-beige-round-arm-sofa","name":"Gray-Beige Round-Arm Bench Sofa","price":"price_1UsPXICHLflCsYNHdLKEfOw2","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_HA","filename":"Gray_Beige_Round_Arm_Sofa_DDS.zip","size":43316835}]},
  "low-arm-sectional-with-chaise":{"id":"low-arm-sectional-with-chaise","name":"Low-Arm Sectional with Chaise","price":"price_1UrpesCHLflCsYNHP0nJrpKA","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-7w","filename":"Low_Arm_Sectional_DDS.zip","size":30472275}]},
  "blue-velvet-chaise":{"id":"blue-velvet-chaise","name":"Blue Velvet Chaise","price":"price_1UrWCWCHLflCsYNHLH7GVAtJ","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-yg","filename":"Blue_Velvet_Chaise_DDS.zip","size":71263763}]},
  "chestnut-chesterfield-sofa":{"id":"chestnut-chesterfield-sofa","name":"Chestnut Chesterfield Sofa","price":"price_1UrTKnCHLflCsYNHvcRoJm5Z","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-tA","filename":"Chestnut_Chesterfield_Sofa_DDS.zip","size":31668597}]},
  "chestnut-chesterfield-set":{"id":"chestnut-chesterfield-set","name":"Chestnut Chesterfield Living Room Set","price":"price_1UrTKlCHLflCsYNHkUeieqiE","amount":699,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-sA","filename":"Chestnut_Chesterfield_Armchair_DDS.zip","size":39636145},{"file":"id:PVbe0j3d8MEAAAAAAAA-sw","filename":"Chestnut_Chesterfield_Loveseat_DDS.zip","size":33884793},{"file":"id:PVbe0j3d8MEAAAAAAAA-tA","filename":"Chestnut_Chesterfield_Sofa_DDS.zip","size":31668597}]},
  "acanthus-leaf-corbel":{"id":"acanthus-leaf-corbel","name":"Acanthus Leaf Corbel","price":"price_1UscaUCHLflCsYNHkjuEN4d3","amount":349,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA_Ug","filename":"Acanthus_Leaf_Corbel_DDS.zip","size":74110261}]},
  "double-scroll-corbel":{"id":"double-scroll-corbel","name":"Double Scroll Corbel","price":"price_1UrSYdCHLflCsYNHuBzst4Pu","amount":349,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-jA","filename":"Double_Scroll_Corbel_DDS.zip","size":25018252}]},
  "oval-scroll-cartouche":{"id":"oval-scroll-cartouche","name":"Oval Scroll Cartouche","price":"price_1UrS4hCHLflCsYNHCK0pR4UG","amount":349,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-gw","filename":"Oval_Scroll_Cartouche_DDS_H.zip","size":79452658}]},
  "carved-scroll-pilaster-capital":{"id":"carved-scroll-pilaster-capital","name":"Carved Scroll Pilaster Capital","price":"price_1UrOZVCHLflCsYNH05QSYXzT","amount":349,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-fg","filename":"Carved_Scroll_Pilaster_Capital_DDS.zip","size":41985015}]},
  "flat-cap-oak-newel-post":{"id":"flat-cap-oak-newel-post","name":"Flat Cap Oak Newel Post","price":"price_1UrVXRCHLflCsYNHrlpYUNRR","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-wg","filename":"Flat_Cap_Oak_Newel_DDS.zip","size":33848965}]},
  "barley-twist-oak-newel-post":{"id":"barley-twist-oak-newel-post","name":"Barley Twist Oak Newel Post","price":"price_1UrVkBCHLflCsYNHTYcCmWUJ","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-xg","filename":"Barley_Twist_Oak_Newel_DDS.zip","size":41264304}]},
  "red-oak-box-newel-post":{"id":"red-oak-box-newel-post","name":"Red Oak Box Newel Post","price":"price_1UrTlJCHLflCsYNHe5si9RAo","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-vg","filename":"Red_Oak_Box_Newel_DDS.zip","size":29944196}]},
  "ball-top-newel-post":{"id":"ball-top-newel-post","name":"Ball Top Newel Post","price":"price_1UrT7cCHLflCsYNHFCodqJUV","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-mg","filename":"Ball_Top_Newel_DDS.zip","size":23445386}]},
  "corinthian-leaf-capital":{"id":"corinthian-leaf-capital","name":"Corinthian Leaf Capital","price":"price_1UrSquCHLflCsYNHMksV44bM","amount":349,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-lw","filename":"Corinthian_Leaf_Capital_DDS.zip","size":91147613}]},
  "spool-201-202-outdoor-set":{"id":"spool-201-202-outdoor-set","name":"Woven Outdoor Lounge Set","price":"price_1UqIRrCHLflCsYNHkd70hNki","amount":499,"currency":"usd","files":[{"filename":"Woven_Outdoor_Lounge_Chair_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-UQ","size":40634736},{"filename":"Woven_Two_Seat_Outdoor_Sofa_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-RQ","size":37343126}]},
  "carver-round-nero-dining-table":{"id":"carver-round-nero-dining-table","name":"Round Ceramic Dining Table","price":"price_1UqGSSCHLflCsYNH3sm0i277","amount":299,"currency":"usd","files":[{"filename":"Round_Ceramic_Dining_Table_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-QA","size":29929001}]},
  "carver-round-teak-dining-table":{"id":"carver-round-teak-dining-table","name":"Round Teak Dining Table","price":"price_1UqGSPCHLflCsYNHubmILON0","amount":299,"currency":"usd","files":[{"filename":"Round_Teak_Dining_Table_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-Pw","size":32674538}]},
  "cherry-slat-bookcase":{"id":"cherry-slat-bookcase","name":"Cherry Slat Bookcase","price":"price_1UrSgaCHLflCsYNHpAKIF2gQ","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-kA","filename":"Cherry_Slat_Bookcase_DDS.zip","size":44691297}]},
  "staggered-grid-bookcase":{"id":"staggered-grid-bookcase","name":"Staggered Grid Bookcase","price":"price_1UrSSECHLflCsYNHASB29a5g","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-iw","filename":"Staggered_Grid_Bookcase_DDS.zip","size":28467148}]},
  "eight-bay-walnut-bookcase":{"id":"eight-bay-walnut-bookcase","name":"Eight Bay Walnut Bookcase","price":"price_1UrSQ4CHLflCsYNHPjT8j7io","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-hw","filename":"Eight_Bay_Walnut_Bookcase_DDS.zip","size":22645317}]},
  "geometric-half-moon-bookcase-set":{"id":"geometric-half-moon-bookcase-set","name":"Geometric Half-Moon Bookcase Set","price":"price_1UqhsfCHLflCsYNHhaAxxUPv","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-aA","filename":"Geometric_Half_Moon_Bookcase_Set_DDS.zip","size":37866564}]},
  "sunmory-tree-bookcase":{"id":"sunmory-tree-bookcase","name":"Tree Bookcase","price":"price_1UqIPmCHLflCsYNHU9YmLSCi","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-Pg","filename":"Tree_Bookcase_DDS.zip","size":17895278}]},
  "antinomia-dining-table":{"id":"antinomia-dining-table","name":"Travertine & Walnut Dining Table","price":"price_1UqGiHCHLflCsYNHoKoYfPdv","amount":299,"currency":"usd","files":[{"filename":"Travertine_and_Walnut_Dining_Table_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-Qg","size":95238341}]},
  "lyncohome-walnut-lift-top-coffee-table":{"id":"lyncohome-walnut-lift-top-coffee-table","name":"Walnut Lift-Top Coffee Table","price":"price_1UqJ7SCHLflCsYNHsCsp97BN","amount":299,"currency":"usd","files":[{"filename":"Walnut_Lift_Top_Coffee_Table_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-QQ","size":85961437}]},
  "corvus-oval-dining-table":{"id":"corvus-oval-dining-table","name":"Oval Porcelain Dining Table","price":"price_1UqGQdCHLflCsYNH5d81kIcC","amount":299,"currency":"usd","files":[{"filename":"Oval_Porcelain_Dining_Table_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-Qw","size":85995345}]},
  "antique-bronze-patio-table":{"id":"antique-bronze-patio-table","name":"Antique Bronze Patio Table","price":"price_1Uq6ZUCHLflCsYNHvykteDeL","amount":299,"currency":"usd","files":[{"filename":"Antique_Bronze_Patio_Table_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-RA","size":32091891}]},
  "spool-202-outdoor-sofa":{"id":"spool-202-outdoor-sofa","name":"Woven Two-Seat Outdoor Sofa","price":"price_1UqGkQCHLflCsYNHvWzNZs8I","amount":299,"currency":"usd","files":[{"filename":"Woven_Two_Seat_Outdoor_Sofa_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-RQ","size":37343126}]},
  "flows-3-seater-outdoor-sofa":{"id":"flows-3-seater-outdoor-sofa","name":"Teak Three-Seat Outdoor Sofa","price":"price_1UqGQJCHLflCsYNHO3l95pYB","amount":299,"currency":"usd","files":[{"filename":"Teak_Three_Seat_Outdoor_Sofa_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-Rg","size":36456294}]},
  "spool-201-outdoor-lounge-chair":{"id":"spool-201-outdoor-lounge-chair","name":"Woven Outdoor Lounge Chair","price":"price_1UqGHUCHLflCsYNHgSL3ogd5","amount":299,"currency":"usd","files":[{"filename":"Woven_Outdoor_Lounge_Chair_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-UQ","size":40634736}]},
  "antique-bronze-patio-chair":{"id":"antique-bronze-patio-chair","name":"Antique Bronze Patio Chair","price":"price_1Uq6ZRCHLflCsYNHsxpHo47T","amount":299,"currency":"usd","files":[{"filename":"Antique_Bronze_Patio_Chair_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-Tw","size":19000427}]},
  "antique-bronze-patio-dining-set": {"id":"antique-bronze-patio-dining-set","name":"Antique Bronze Patio Dining Set","price":"price_1Uq5lRCHLflCsYNHMnMUlKB8","amount":499,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-TQ","size":79922114,"filename":"Antique_Bronze_Patio_Dining_Set_DDS.zip"}]},
  "caramel-tufted-mid-century-armchair": {"id":"caramel-tufted-mid-century-armchair","name":"Caramel Tufted Mid-Century Armchair","price":"price_1Uq4gJCHLflCsYNHdCrJ8jen","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-Ww","size":39331691,"filename":"Caramel_Tufted_Mid_Century_Armchair_DDS.zip"}]},
  "black-quilted-executive-chair": {"id":"black-quilted-executive-chair","name":"Black Quilted Executive Chair","price":"price_1Uq40mCHLflCsYNHlIYpPBik","amount":299,"currency":"usd","files":[{"filename":"Black_Quilted_Executive_Chair_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-Wg","size":36657439}]},
  "stone-gray-cloud-sectional-with-ottoman": {"id":"stone-gray-cloud-sectional-with-ottoman","name":"Stone Gray Modular Sectional with Ottoman","price":"price_1Uq3w7CHLflCsYNHpFueHU7N","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-XA","filename":"Stone_Gray_Modular_Sectional_with_Ottoman_DDS.zip","size":55336709}]},
  "cognac-tufted-mid-century-sofa": {"id":"cognac-tufted-mid-century-sofa","name":"Cognac Tufted Mid-Century Sofa","price":"price_1Uq2UnCHLflCsYNHotSQP74L","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-YQ","filename":"Cognac_Tufted_Mid_Century_Sofa_DDS.zip","size":35507034}]},
  "cognac-leather-rolled-arm-sofa": {"id":"cognac-leather-rolled-arm-sofa","name":"Cognac Leather Rolled-Arm Sofa","price":"price_1Upz06CHLflCsYNHIEekzqHr","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-Yg","filename":"Cognac_Leather_Rolled_Arm_Sofa_DDS.zip","size":83852005}]},
  "dark-mahogany-bentwood-chair": {"id":"dark-mahogany-bentwood-chair","name":"Dark Mahogany Bentwood Chair","price":"price_1UpkruCHLflCsYNHC6IokkBf","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-YA","filename":"Dark_Mahogany_Bentwood_Chair_DDS.zip","size":31702281}]},
  "cognac-leather-rolled-arm-club-chair": {"id":"cognac-leather-rolled-arm-club-chair","name":"Cognac Leather Rolled-Arm Club Chair","price":"price_1UpFz6CHLflCsYNHFFGyncd3","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-Zg","filename":"Cognac_Leather_Rolled_Arm_Club_Chair_DDS.zip","size":104648963}]},
  "victorian-cane-back-armchair": {"id":"victorian-cane-back-armchair","name":"Victorian Cane-Back Armchair","price":"price_1Up2JbCHLflCsYNH6d8Fkh0v","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-Zw","filename":"Victorian_Cane_Back_Armchair_DDS.zip","size":68910707}]},
  "burgundy-wingback-chair": {"id":"burgundy-wingback-chair","name":"Burgundy Rolling Wingback Chair","price":"price_1Uou2TCHLflCsYNHTglPXzXx","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-SQ","filename":"Burgundy_Rolling_Wingback_Chair_DDS.zip","size":41130032}]},
  "amish-shaker-chair": {
  "id": "amish-shaker-chair",
  "name": "Amish Shaker Chair",
  "price": "price_1Up2E9CHLflCsYNHxM6HZqEx",
  "amount": 299,
  "currency": "usd",
  "files": [
    {
      "file": "id:PVbe0j3d8MEAAAAAAAA-SA",
      "filename": "Amish_Shaker_Chair_DDS.zip",
      "size": 18828462
    }
  ]
},
  "floral-archive": {
    "id": "floral-archive",
    "name": "The Floral Archive — 24 Decorative Wallpaper Designs",
    "price": "price_1UnNLBCHLflCsYNHUGmskKa3",
    "amount": 900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Vg",
        "filename": "Floral_Archive_01-02_DDS.zip",
        "size": 83723066
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-WA",
        "filename": "Floral_Archive_03-04_DDS.zip",
        "size": 83659934
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Vw",
        "filename": "Floral_Archive_05-06_DDS.zip",
        "size": 89012685
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-XQ",
        "filename": "Floral_Archive_07-08_DDS.zip",
        "size": 90845995
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Xw",
        "filename": "Floral_Archive_09-10_DDS.zip",
        "size": 88879254
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Xg",
        "filename": "Floral_Archive_11-12_DDS.zip",
        "size": 86675457
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-ZQ",
        "filename": "Floral_Archive_13-14_DDS.zip",
        "size": 86864073
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-ZA",
        "filename": "Floral_Archive_15-16_DDS.zip",
        "size": 85363474
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Yw",
        "filename": "Floral_Archive_17-18_DDS.zip",
        "size": 91472758
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-TA",
        "filename": "Floral_Archive_19-20_DDS.zip",
        "size": 88237285
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Ug",
        "filename": "Floral_Archive_21-22_DDS.zip",
        "size": 89337649
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-UA",
        "filename": "Floral_Archive_23-24_DDS.zip",
        "size": 89836864
      }
    ]
  },
  "deco-wallpaper": {
    "id": "deco-wallpaper",
    "name": "Art Deco Wallpaper",
    "price": "price_1UnDUYCHLflCsYNHTCEGq6YU",
    "amount": 1800,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7rQ",
        "filename": "Stagefold_Art_Deco_Wallpaper_V3.zip",
        "size": 180760100
      }
    ]
  },
  "london": {
    "id": "london",
    "name": "Historic London Storefronts",
    "price": "price_1UnNLDCHLflCsYNHPDkJnktj",
    "amount": 900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Sw",
        "filename": "Historic_London_Storefronts_DDS.zip",
        "size": 55651420
      }
    ]
  },
  "gold": {
    "id": "gold",
    "name": "Gold Acanthus Ornaments",
    "price": "price_1UnNLECHLflCsYNHyo7r3FKv",
    "amount": 900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Sg",
        "filename": "Gold_Acanthus_Ornaments_DDS.zip",
        "size": 6889858
      }
    ]
  },
  "floral": {
    "id": "floral",
    "name": "Botanical Wallpaper",
    "price": "price_1UnEPICHLflCsYNHnAOwzLmJ",
    "amount": 2200,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA70w",
        "filename": "Stagefold_Floral_Wallpaper_Part_1.zip",
        "size": 141193865
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA70g",
        "filename": "Stagefold_Floral_Wallpaper_Part_2.zip",
        "size": 124120189
      }
    ]
  },
  "railings": {
    "id": "railings",
    "name": "Art Deco Railings",
    "price": "price_1UnNLGCHLflCsYNHhEbY23Fy",
    "amount": 900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Tg",
        "filename": "Art_Deco_Railings_DDS.zip",
        "size": 57891846
      }
    ]
  },
  "lamps": {
    "id": "lamps",
    "name": "Victorian Street Lamps",
    "price": "price_1UnEPMCHLflCsYNHktz1eBCT",
    "amount": 1600,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7ow",
        "filename": "Stagefold_Victorian_Street_Lamps.zip",
        "size": 29118206
      }
    ]
  },
  "georgian": {
    "id": "georgian",
    "name": "Georgian Patterns",
    "price": "price_1UnEPNCHLflCsYNHwW2X0pIR",
    "amount": 1200,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7kw",
        "filename": "Stagefold_Georgian.zip",
        "size": 7655695
      }
    ]
  },
  "victorian": {
    "id": "victorian",
    "name": "Victorian Ornament Patterns",
    "price": "price_1UnNLICHLflCsYNHkFbgEc0b",
    "amount": 900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7jQ",
        "filename": "Stagefold_Victorian_Ornament_Product.zip",
        "size": 5407520
      }
    ]
  },
  "deco": {
    "id": "deco",
    "name": "Art Deco Surface Patterns",
    "price": "price_1UnEPQCHLflCsYNHUM70ZKlL",
    "amount": 1200,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7kg",
        "filename": "Stagefold_Art_Deco.zip",
        "size": 3369484
      }
    ]
  },
  "ornament": {
    "id": "ornament",
    "name": "Architectural Ornament",
    "price": "price_1UnEPSCHLflCsYNHrvHKPvMV",
    "amount": 1200,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7lQ",
        "filename": "Stagefold_Architectural_Ornament.zip",
        "size": 3721777
      }
    ]
  },
  "textures": {
    "id": "textures",
    "name": "Scenic Textures",
    "price": "price_1UnEPTCHLflCsYNHaXMb6jvb",
    "amount": 1400,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7mg",
        "filename": "Stagefold_Scenic_Textures.zip",
        "size": 33588891
      }
    ]
  },
  "marble": {
    "id": "marble",
    "name": "Deep Teal Marble",
    "price": "price_1UnEPVCHLflCsYNH69zBEIMH",
    "amount": 500,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xQ",
        "filename": "Moody Deep Teal Marbled Texture.png",
        "size": 2185189
      }
    ]
  },
  "frame": {
    "id": "frame",
    "name": "Antique Gold Double-Ring Frame",
    "price": "price_1UnEPWCHLflCsYNHMKM5cLcf",
    "amount": 500,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xg",
        "filename": "Antique Gold Double-Ring Frame.png",
        "size": 760927
      }
    ]
  },
  "crest": {
    "id": "crest",
    "name": "Antique Gold Acanthus Crest",
    "price": "price_1UnEPYCHLflCsYNHCzRRjggx",
    "amount": 500,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xw",
        "filename": "Antique Gold Acanthus Crest.png",
        "size": 2225401
      }
    ]
  },
  "sample": {
    "id": "sample",
    "name": "Archived Digital Design Supply Download",
    "price": "price_1UnEPaCHLflCsYNHUJd0kDKk",
    "amount": 0,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Rw",
        "filename": "Free_Sample_DDS.zip",
        "size": 393709
      }
    ]
  },
  "deco-bundle": {
    "id": "deco-bundle",
    "name": "The Art Deco Edit",
    "price": "price_1UnEPcCHLflCsYNHpYtBJ11Q",
    "amount": 3700,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7rQ",
        "filename": "Stagefold_Art_Deco_Wallpaper_V3.zip",
        "size": 180760100
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Tg",
        "filename": "Art_Deco_Railings_DDS.zip",
        "size": 57891846
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7kg",
        "filename": "Stagefold_Art_Deco.zip",
        "size": 3369484
      }
    ]
  },
  "victorian-bundle": {
    "id": "victorian-bundle",
    "name": "The Victorian Streetscape",
    "price": "price_1UnEPdCHLflCsYNH6gqRREW9",
    "amount": 3900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Sw",
        "filename": "Historic_London_Storefronts_DDS.zip",
        "size": 55651420
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7ow",
        "filename": "Stagefold_Victorian_Street_Lamps.zip",
        "size": 29118206
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7jQ",
        "filename": "Stagefold_Victorian_Ornament_Product.zip",
        "size": 5407520
      }
    ]
  },
  "metal-bundle": {
    "id": "metal-bundle",
    "name": "The Gilded Details",
    "price": "price_1UnEPfCHLflCsYNHfJgoasYZ",
    "amount": 2900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Sg",
        "filename": "Gold_Acanthus_Ornaments_DDS.zip",
        "size": 6889858
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Tg",
        "filename": "Art_Deco_Railings_DDS.zip",
        "size": 57891846
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xg",
        "filename": "Antique Gold Double-Ring Frame.png",
        "size": 760927
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xw",
        "filename": "Antique Gold Acanthus Crest.png",
        "size": 2225401
      }
    ]
  },
  "wallpaper-bundle": {
    "id": "wallpaper-bundle",
    "name": "The Wallpaper Library",
    "price": "price_1UnEPhCHLflCsYNHSdZfdu4U",
    "amount": 4900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7rQ",
        "filename": "Stagefold_Art_Deco_Wallpaper_V3.zip",
        "size": 180760100
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA70w",
        "filename": "Stagefold_Floral_Wallpaper_Part_1.zip",
        "size": 141193865
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA70g",
        "filename": "Stagefold_Floral_Wallpaper_Part_2.zip",
        "size": 124120189
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7kw",
        "filename": "Stagefold_Georgian.zip",
        "size": 7655695
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7jQ",
        "filename": "Stagefold_Victorian_Ornament_Product.zip",
        "size": 5407520
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7kg",
        "filename": "Stagefold_Art_Deco.zip",
        "size": 3369484
      }
    ]
  }
});
const LEGACY_PRICES=Object.freeze({"amish-shaker-chair":{"price":"price_1UoS7bCHLflCsYNHRfV43Dwp","amount":199},"floral-archive":{"price":"price_1UnEv3CHLflCsYNHJHYd1lBa","amount":2999},"london":{"price":"price_1UnEP6CHLflCsYNHvsGL9kAs","amount":2200},"gold":{"price":"price_1UnEPHCHLflCsYNHw2Xelwv6","amount":1500},"railings":{"price":"price_1UnEPKCHLflCsYNH9ORy5rRT","amount":1800},"victorian":{"price":"price_1UnEPPCHLflCsYNHXOdUT4Nv","amount":1000}});
const uniqueFiles=items=>[...new Map(items.flatMap(p=>p.files).map(f=>[f.file,f])).values()];
const itemsFor=ids=>Array.isArray(ids)&&ids.length>0&&ids.length<=Object.keys(PRODUCTS).length&&new Set(ids).size===ids.length&&ids.every(id=>typeof id==='string'&&Object.hasOwn(PRODUCTS,id))?ids.map(id=>PRODUCTS[id]):null;
const total=items=>items.reduce((n,p)=>n+p.amount,0);
const safeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const maxAge=7*86400;
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const cookie=req=>(req.headers.cookie||'').match(/(?:^|;\s*)sf_prod=([a-f0-9]{64})(?:;|$)/)?.[1];
const validSession=s=>/^cs_live_[a-zA-Z0-9]+$/.test(s||'');
const origin=(process.env.PUBLIC_ORIGIN||'').replace(/\/$/,'');
// Keep previously opened carts and host-only order cookies on their original host.
const storeDomain='https://digitaldesignsupply.com';
const previousStore='https://stagefold-checkout-sandbox.onrender.com';
function sameStoreOrigin(req, publicOrigin=origin){
 const from=req.headers.origin;
 if(!from || !publicOrigin)return false;
 if(publicOrigin!==storeDomain)return from===publicOrigin;
 return (from===storeDomain||from===previousStore) && from==='https://'+req.headers.host;
}
function storefrontRedirect(req,u,publicOrigin=origin){
 if(publicOrigin===storeDomain && req.method==='GET' &&
    req.headers.host==='stagefold-checkout-sandbox.onrender.com' &&
    (storefrontPaths.has(u.pathname)||u.pathname==='/feedback')){
  return storeDomain+u.pathname+u.search;
 }
}

const key=process.env.STRIPE_SECRET_KEY||'';
const configured=()=>/^(sk|rk)_live_/.test(key)&&/^https:\/\/[a-z0-9.-]+$/.test(origin)&&Boolean(process.env.DROPBOX_APP_KEY&&process.env.DROPBOX_APP_SECRET&&process.env.DROPBOX_REFRESH_TOKEN);
const enabled=()=>configured()&&process.env.CHECKOUT_ENABLED==='true';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
function json(res,status,value){res.writeHead(status,{...headers,'Content-Type':'application/json'});res.end(JSON.stringify(value))}
const brandCss=":root{--ink:#17211e;--teal:#153b35;--paper:#f7f7f2;--gold:#d8ed79;--line:#d9dfd7;--muted:#65716a}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.6 system-ui,-apple-system,BlinkMacSystemFont,\"Segoe UI\",Arial,sans-serif}a{color:var(--teal)}.topline{background:var(--ink);color:white;text-align:center;padding:7px 12px;font-size:11px;font-weight:650}header{border-bottom:1px solid var(--line);padding:18px max(5vw,16px);display:flex;justify-content:space-between;align-items:center;gap:14px}.brand{display:block;min-width:0}.brand img{display:block;width:231px;max-width:100%;height:auto}.nav{color:var(--ink);font-size:13px;font-weight:650;white-space:nowrap;text-decoration:none;background:#e9ede5;padding:8px 12px;border-radius:6px}main{max-width:850px;margin:34px auto;padding:0 18px}.panel{border:1px solid var(--line);border-radius:14px;background:#fff;padding:clamp(22px,5vw,42px);box-shadow:0 12px 36px #101b1510}h1{font-size:clamp(30px,5vw,47px);line-height:1.08;font-weight:760;letter-spacing:-.05em;margin:8px 0 16px}h2{font-size:24px;font-weight:750;letter-spacing:-.04em;color:var(--ink)}p{margin:12px 0 20px}.eyebrow{font-size:11px;font-weight:720;color:var(--muted);letter-spacing:.06em;text-transform:uppercase}.btn{display:inline-block;background:var(--ink);color:#fff;padding:12px 17px;text-decoration:none;border:0;border-radius:7px;font:inherit;font-weight:700;cursor:pointer}.btn:hover{background:var(--teal)}.files{list-style:none;padding:0;margin:18px 0}.files li{border-top:1px solid var(--line);padding:15px 0;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;overflow-wrap:anywhere}.files small{display:block;color:var(--muted)}.muted{color:var(--muted);font-size:13px}.recovery{border-top:1px solid var(--line);margin-top:24px;padding-top:20px}footer{text-align:center;padding:24px;color:var(--muted);font-size:12px}a:focus-visible,button:focus-visible{outline:3px solid #739b37;outline-offset:3px}@media(max-width:450px){header{gap:10px;padding-block:14px}.nav{font-size:12px;padding:8px}.panel{padding:20px}.files li .btn{width:100%;text-align:center}}";
// The same promise appears above the collection filters and on the policy page.
const importPromise='If a listed file won’t import cleanly or loses its textures, we’ll fix it or refund you.';
const licence={path:'/licence-and-refunds',heading:'Licence and refunds'};
const licenceLink='<a class="licence-link" href="'+licence.path+'">'+licence.heading+'</a>';
const changelog={path:'/changelog',heading:'New packs and collections'};
const footerLinks=`<span class="footer-links"><a class="studio-credit" href="/#studio">Designed and maintained by the Digital Design Supply studio</a>${licenceLink}<a href="${changelog.path}">Changelog</a></span>`;
const licenceCss=`
.footer-links{display:inline-flex;flex-wrap:wrap;justify-content:center;gap:0 20px}
a.licence-link,.footer-links a{display:inline-flex;align-items:center;min-height:44px;color:var(--teal);font-size:14px;line-height:1.35;font-weight:650;text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
a.licence-link:hover,a.licence-link:focus-visible,.footer-links a:is(:hover,:focus-visible){text-decoration-thickness:2px}
footer.footer .footer-links a{color:var(--paper)}
.footrow .footer-links{flex-basis:25rem}
@media(max-width:940px){.footrow .footer-links{flex-basis:100%}}
.footer-links .studio-credit{flex-basis:100%;justify-content:center;text-align:center;text-wrap:balance;font-size:13px}
.about .studio-note{border-top:1px solid var(--line);padding-top:16px;scroll-margin-top:110px}
.studio-note h3{margin:0 0 8px;font-size:19px}
.studio-profiles{display:flex;flex-wrap:wrap;gap:8px}
.studio-profiles a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:0 14px;border:1px solid var(--teal);border-radius:var(--radius);color:var(--teal);font-size:14px;font-weight:650;text-decoration:none}
.studio-profiles a:is(:hover,:focus-visible){background:var(--teal);color:var(--paper)}
.studio-profiles a:focus-visible{outline:2px solid var(--teal);outline-offset:3px}
.armchair-offer{display:grid;grid-template-columns:1fr 1fr;gap:12px 24px;align-items:center;margin:0 0 16px;padding:12px 16px;background:var(--paper);border-left:3px solid var(--teal);font-size:14px;line-height:1.5;color:var(--ink)}
.armchair-copy strong{display:block;font-size:18px;margin-bottom:6px}
.armchair-copy [role=status]+div{margin-top:10px}
.armchair-offer figure{margin:0;min-width:0}
.armchair-offer img{display:block;width:100%;height:auto}
.armchair-offer figcaption{display:grid;grid-template-columns:repeat(3,1fr);font-weight:700;font-size:clamp(12px,1.2vw,14px);text-align:center}
.armchair-offer small{display:block;font-weight:400;font-size:12px}
@media(max-width:780px){.armchair-offer{grid-template-columns:1fr;padding:12px}.armchair-offer figure{width:100%;max-width:480px;justify-self:center}}
.armchair-offer a{color:var(--teal);font-weight:700;text-decoration:underline;text-underline-offset:3px}
.section-head.shop-heading{align-items:center;flex-wrap:wrap;gap:8px 16px}
.shop-heading p{display:flex;flex:1 1 480px;align-items:center;justify-content:center;gap:0 16px;margin:0;color:var(--ink);font-size:14px;line-height:1.45;text-wrap:balance}
.shop-heading a.licence-link{flex-shrink:0}
@media(max-width:1150px){
 .shop-heading p{order:1;flex-basis:100%;justify-content:flex-start}
}
.collection-intro a.licence-link{margin-left:5px}
.card-files:has(+.licence-link){margin-bottom:0}
.card-files+a.licence-link{align-self:flex-start;font-size:13px;margin-bottom:4px}
.file-specs a.licence-link{margin-top:4px}
@media(max-width:600px){
 .shop-heading p{flex-direction:column;align-items:flex-start;text-wrap:pretty}
 .collection-intro a.licence-link{display:flex;width:fit-content;margin-left:0}
}
`;

function page(res,status,body,title='Orders &amp; Downloads'){
 const isCustomRequest=title==='Request a custom item';
 res.writeHead(status,{...headers,'Content-Type':'text/html; charset=utf-8',...(title==='Visitor feedback'?{'Referrer-Policy':'same-origin'}:{}),'Content-Security-Policy':"default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; "+heycatch.scriptPolicy+"; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"});res.end('<!doctype html><html lang="en"><head><meta charset="utf-8">'+heycatch.head(res.req)+'<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" type="image/svg+xml" href="/dds-mark.svg"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">'+(isCustomRequest?seoHead('Custom 3D Models & CAD Drawings | Digital Design Supply','Request a custom digital design asset. Share reference images, dimensions, file formats and your deadline for a 3D model, CAD drawing or rendering.',storeDomain+'/custom-request'):'<title>Digital Design Supply | '+title+'</title>')+'<style>'+brandCss+licenceCss+'</style>'+navigationStyle+'</head><body><div class="topline">Digital design assets created by designers, for designers.</div><header><a class="brand" href="/" aria-label="Digital Design Supply home"><img src="/dds-logo.svg" width="588" height="112" alt="Digital Design Supply"></a>'+shopNavigation('',isCustomRequest)+'</header><main><section class="panel">'+body+'</section></main><footer>Digital Design Supply · Secure digital delivery<br>'+footerLinks+'</footer>'+ (status===200?analyticsNotice+'<script src="/analytics-page.js" defer></script>':'')+'</body></html>')}
// Retry only transient upstream failures; never retry a rejected authorization or changed file.
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function upstream(label,url,options,retry=true){
 for(let attempt=0;attempt<(retry?3:1);attempt++){
  let response;
  try{response=await fetch(url,{...options,signal:AbortSignal.timeout(options.timeoutMs||15000)})}
  catch(e){console.warn('Stagefold upstream '+label+' transport failure; attempt '+(attempt+1)+'; '+(e.name==='TimeoutError'?'timeout':'network'));if(!retry||attempt===2)throw Error(label+' transport failure');await pause(350*(attempt+1));continue}
  if(retry&&(response.status===429||response.status>=500)&&attempt<2){console.warn('Stagefold upstream '+label+' HTTP '+response.status+'; retry '+(attempt+1));await response.body?.cancel().catch(()=>{});await pause(Math.min(3000,Math.max(350*(attempt+1),Number(response.headers.get('retry-after')||0)*1000||0)));continue}
  return response
 }
 throw Error(label+' transport failure')
}
async function stripe(method,route,form,idempotency){const h={Authorization:'Bearer '+key,'Stripe-Version':'2026-09-30.endive'};if(form)h['Content-Type']='application/x-www-form-urlencoded';if(idempotency)h['Idempotency-Key']=idempotency;const r=await upstream('Stripe '+(route.includes('/line_items')?'line items':route.startsWith('checkout/sessions')?'checkout session':route.startsWith('prices/')?'price':'account'),'https://api.stripe.com/v1/'+route,{method,headers:h,body:form,timeoutMs:12000},method==='GET'||Boolean(idempotency));const d=await r.json();if(!r.ok)throw Error('Stripe request failed: '+r.status);return d}
async function dropboxToken(){const r=await upstream('Dropbox token','https://api.dropboxapi.com/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(process.env.DROPBOX_APP_KEY+':'+process.env.DROPBOX_APP_SECRET).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:process.env.DROPBOX_REFRESH_TOKEN}),timeoutMs:12000});const d=await r.json();if(!r.ok||!d.access_token)throw Error('Dropbox token exchange failed HTTP '+r.status);return d.access_token}
async function checkFile(f,token){token=token||await dropboxToken();const r=await upstream('Dropbox metadata','https://api.dropboxapi.com/2/files/get_metadata',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({path:f.file}),timeoutMs:12000});const d=await r.json();if(!r.ok)throw Error('Dropbox metadata failed HTTP '+r.status);if(d['.tag']!=='file'||d.id!==f.file||d.size!==f.size||d.name!==f.filename)throw Error('Delivery file mismatch');return token}
async function checkFiles(files){const token=await dropboxToken();await Promise.all(files.map(f=>checkFile(f,token)));return token}
async function preflight(items,call=stripe,storage=checkFiles){const [a,prices]=await Promise.all([call('GET','account'),Promise.all(items.map(p=>call('GET','prices/'+p.price))),storage(uniqueFiles(items))]);if(a.id!==ACCOUNT||a.charges_enabled!==true||prices.some((p,i)=>p.id!==items[i].price||p.active!==true||p.livemode!==true||p.type!=='one_time'||p.unit_amount!==items[i].amount||p.currency!=='usd'))throw Error('Stripe configuration mismatch');return true}
function sessionItems(s,browser,recovered=false,lines=null){let items=itemsFor(s?.metadata?.items?.split(','));if(items&&lines?.has_more===false&&Array.isArray(lines.data))items=items.map(p=>{const old=LEGACY_PRICES[p.id];return old&&lines.data.some(l=>l.price?.id===old.price&&l.quantity===1&&l.amount_total===old.amount)?{...p,...old}:p});return (browser||recovered)&&items&&validSession(s.id)&&s.livemode===true&&s.mode==='payment'&&s.metadata?.store==='stagefold-production-v2'&&(recovered||s.metadata?.browser===hash(browser))&&s.amount_total===total(items)&&s.currency==='usd'?items:null}
function paid(s,lines,browser,recovered=false){const items=sessionItems(s,browser,recovered,lines);if(!items||s.status!=='complete'||!Number.isInteger(s.created)||s.created>Math.floor(Date.now()/1000)+60||Date.now()/1000-s.created>maxAge)return null;
const amount=total(items),pi=s.payment_intent,c=pi?.latest_charge;
if(amount===0?s.payment_status!=='no_payment_required':!(s.payment_status==='paid'&&pi?.status==='succeeded'&&pi.amount_received===amount&&pi.currency==='usd'&&c?.paid===true&&c.refunded===false&&c.amount_refunded===0&&c.disputed===false))return null;
if(lines?.has_more!==false||lines.data?.length!==items.length||!items.every(p=>lines.data.filter(l=>l.price?.id===p.price&&l.quantity===1&&l.amount_total===p.amount).length===1))return null;return items}
// Recovery links are signed server-side and only issued for independently verified orders.
// HKDF domain-separates the signing key from Stripe authentication; key rotation invalidates old links.
const recoveryKey=()=>crypto.hkdfSync('sha256',key||'stagefold-self-test-only','stagefold-recovery-v1','order-access',32);
const signRecovery=(id,expiry)=>{const data=id+'.'+expiry;return data+'.'+crypto.createHmac('sha256',recoveryKey()).update(data).digest('hex')};
function recoveryId(token,now=Math.floor(Date.now()/1000)){
 if(typeof token!=='string'||token.length>512)return null;
 const [id,exp,mac,...extra]=token.split('.');if(extra.length||!validSession(id)||!/^\d{10}$/.test(exp||'')||!/^\w{64}$/.test(mac||'')||!/^[a-f0-9]{64}$/.test(mac)||Number(exp)<=now||Number(exp)>now+maxAge)return null;
 const expected=signRecovery(id,Number(exp)).split('.').pop();return crypto.timingSafeEqual(Buffer.from(mac,'hex'),Buffer.from(expected,'hex'))?id:null
}
const recoveryCookie=req=>(req.headers.cookie||'').match(/(?:^|;\s*)sf_recovery=([A-Za-z0-9_.]+)(?:;|$)/)?.[1];
async function verifyOrder(id,browser,call=stripe,recovered=false){if(!validSession(id)||(!browser&&!recovered))return null;try{const [s,lines]=await Promise.all([call('GET','checkout/sessions/'+encodeURIComponent(id)+'?expand[]=payment_intent.latest_charge'),call('GET','checkout/sessions/'+encodeURIComponent(id)+'/line_items?limit=100')]);const items=paid(s,lines,browser,recovered);return items?{items,s}:null}catch(e){if(e.message==='Stripe request failed: 404')return null;throw e}}
async function verify(id,browser,call=stripe,recovered=false){return (await verifyOrder(id,browser,call,recovered))?.items||null}
function recoveryLink(s){return origin+'/recover#'+signRecovery(s.id,s.created+maxAge)}
function event(name,fields={}){if(process.argv.includes('--self-test'))return;console.log('SF_EVENT '+JSON.stringify({event:name,...fields}))}
const orderRef=id=>hash(id).slice(0,24);
function orderPage(order,purchase=false){const {items,s}=order,id=s.id;const buyer=purchase&&heycatch.buyer(s);return '<span hidden id="dds-order" '+(buyer?'data-buyer="'+buyer+'" ':'')+'data-order="'+orderRef(id)+'" data-items="'+safeHtml(items.map(p=>p.id).join(','))+'" data-purchase="'+(purchase?'yes':'no')+'"></span><div class="eyebrow">Order confirmed · secure delivery</div><h1>Thank you for your order.</h1><p>Your digital assets are ready to download.</p><p class="muted">Order total: $'+(total(items)/100).toFixed(2)+' USD · Access expires '+new Date((s.created+maxAge)*1000).toISOString().slice(0,10)+' UTC</p><h2>Your files</h2><ul class="files">'+uniqueFiles(items).map((f,i)=>'<li><span>'+safeHtml(customerFilename(f))+'<small>'+(f.size/1e6).toFixed(2)+' MB</small></span><a class="btn" href="/download?session_id='+encodeURIComponent(id)+'&amp;file='+i+'">Download file</a></li>').join('')+'</ul><div class="recovery"><h2>Access on another device</h2><p>Save this private link to reopen your order on any browser until it expires. Anyone with this link can access your order; do not share it publicly.</p><a href="'+safeHtml(recoveryLink(s))+'">Open or copy your private order link</a></div><p><a href="/">Continue shopping</a></p>'}
const emailConfigured=()=>Boolean(process.env.RESEND_API_KEY&&process.env.RECEIPT_FROM&&process.env.STRIPE_WEBHOOK_SECRET);
const customerStories=require('./customer-stories.cjs');
async function sendReceipt(order,call=stripe){
 if(!emailConfigured())throw Error('Receipt email not configured');
 const {s,items}=order;if(s.metadata?.sf_receipt_sent==='yes')return;
 const recipient=s.customer_details?.email;if(typeof recipient!=='string'||!recipient.includes('@'))throw Error('Receipt email unavailable');
 const link=recoveryLink(s),amount=(total(items)/100).toFixed(2),list=items.map(p=>p.name).join(', ');
 const response=await upstream('Receipt email','https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'stagefold-receipt-'+orderRef(s.id)},body:JSON.stringify({from:process.env.RECEIPT_FROM.replace(/^(?:Studio Supply|Stagefold)(?=\s*<)/i,'Digital Design Supply'),to:[recipient],subject:'Your Digital Design Supply order and downloads',text:'Thank you for your Digital Design Supply order. '+list+' — $'+amount+' USD. Your private download link (expires seven days after checkout): '+link+'\n\n'+customerStories.invitation,html:'<h1 style="color:#153b35;font-family:Arial,sans-serif">Thank you for your Digital Design Supply order.</h1><p>'+safeHtml(list)+' — $'+amount+' USD</p><p><a href="'+safeHtml(link)+'">Access your digital downloads</a></p><p>Keep this link private. It expires seven days after checkout.</p><p>'+safeHtml(customerStories.invitation)+'</p>'}),timeoutMs:12000});
 if(!response.ok)throw Error('Receipt email HTTP '+response.status);
 await call('POST','checkout/sessions/'+encodeURIComponent(s.id),new URLSearchParams({'metadata[sf_receipt_sent]':'yes'}),'sf-receipt-mark-'+orderRef(s.id));event('receipt_sent',{order:orderRef(s.id)})
}
// Simultaneous Stripe deliveries share one job. The existing receipt marker
// on the verified Stripe session covers later retries and server restarts.
function receiptProcessor(verify,send,record){
 const jobs=new Map();
 return async id=>{
  if(jobs.has(id))return jobs.get(id);
  const job=(async()=>{
   const order=await verify(id);
   if(!order||order.s.metadata.sf_receipt_sent==='yes')return;
   await send(order);
   await record(order);
  })();
  jobs.set(id,job);
  try{await job}finally{jobs.delete(id)}
 };
}
function webhookValid(raw,header,secret,now=Math.floor(Date.now()/1000)){
 if(!secret||typeof header!=='string')return false;const parts=header.split(','),ts=parts.find(x=>x.startsWith('t='))?.slice(2);if(!/^\d+$/.test(ts||'')||Math.abs(now-Number(ts))>300)return false;
 const sig=crypto.createHmac('sha256',secret).update(ts+'.').update(raw).digest();
 return parts.filter(x=>x.startsWith('v1=')).some(x=>/^[a-f0-9]{64}$/.test(x.slice(3))&&crypto.timingSafeEqual(sig,Buffer.from(x.slice(3),'hex')))
}
async function rawBody(req,max=262144){let n=0;const chunks=[];for await(const chunk of req){n+=chunk.length;if(n>max)throw Error('Body too large');chunks.push(chunk)}return Buffer.concat(chunks)}

function checkoutForm(browser,items,returnOrigin=origin){const f=new URLSearchParams({mode:'payment','branding_settings[display_name]':'Digital Design Supply',success_url:returnOrigin+'/checkout/return?session_id={CHECKOUT_SESSION_ID}',cancel_url:returnOrigin+'/', 'metadata[store]':'stagefold-production-v2','metadata[browser]':hash(browser),'metadata[items]':items.map(p=>p.id).join(','),'allowed_payment_method_types[0]':'card','automatic_tax[enabled]':'false','adaptive_pricing[enabled]':'false'});items.forEach((p,i)=>{f.set('line_items['+i+'][price]',p.price);f.set('line_items['+i+'][quantity]','1')});return f}
async function openFile(f,token){const r=await upstream('Dropbox download','https://content.dropboxapi.com/2/files/download',{method:'POST',headers:{Authorization:'Bearer '+token,'Dropbox-API-Arg':JSON.stringify({path:f.file})},timeoutMs:300000});if(!r.ok||!r.body)throw Error('Dropbox download failed HTTP '+r.status);const meta=JSON.parse(r.headers.get('dropbox-api-result')||'{}');if(meta.id!==f.file||meta.size!==f.size||meta.name!==f.filename){await r.body.cancel();throw Error('Wrong delivery file')}return r.body}
async function readBody(req){let n=0;const chunks=[];for await(const c of req){n+=c.length;if(n>8192)throw Error('Too large');chunks.push(c)}return JSON.parse(Buffer.concat(chunks).toString())}
const rate=new Map();function allowed(ip){const now=Date.now();for(const [k,v] of rate)if(v.until<now)rate.delete(k);const v=rate.get(ip)||{n:0,until:now+60000};v.n++;rate.set(ip,v);return v.n<=15}
function validCart(d){return d&&itemsFor(d.ids)&&![STORAGE_BUNDLE,EUCALYPTUS_SET,ASH_DINING_SET,CEMENT_SET].some(set=>d.ids.includes(set.id)&&set.members.some(id=>d.ids.includes(id)))&&d.ids.every(id=>!['metal-bundle','railings','sample','london','marble','frame','crest','floral','wallpaper-bundle','textures','deco-wallpaper','deco-bundle','lamps','victorian-bundle','deco','georgian','ornament','deco','georgian','ornament','victorian'].includes(id))&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(d.requestId||'')}
function productImageViewer(){
 const css=document.createElement('style');
 css.textContent=`
 .detail .sf-preview-trigger{display:block;width:100%;background:var(--teal);color:var(--paper);padding:0;position:relative;cursor:zoom-in;text-align:center}
 /* Reserve space for the enlarge label and purchase row, even on short screens. */
 .detail .sf-preview-trigger img{display:block;width:100%;object-fit:contain;max-height:min(65dvh,calc(92dvh - 189px))}
 .sf-purchase{display:flex;align-items:center;gap:16px;margin-top:12px}
 .sf-purchase .price{margin:0;font-size:24px;line-height:1.2;letter-spacing:-.04em;white-space:nowrap}
 .sf-purchase .btn{flex:1;width:auto;margin:0;min-height:46px;font-size:14px}
 @media(min-width:761px){.sf-preview-panel{position:sticky;top:0}}
 @media(max-width:760px){
  /* Let the price and button stick for the full description as the image scrolls away. */
  .detail{display:block}
  .sf-preview-panel{display:contents}
  #modalContent:has(.detail){scroll-padding-top:76px}
  .detail .sf-preview-trigger img{max-height:min(48dvh,calc(94dvh - 180px))}
  .sf-purchase{
   position:sticky;top:0;z-index:1;background:var(--white);
   gap:12px;margin:0 0 11px;padding:12px 0 10px;border-bottom:1px solid var(--line)
  }
  .sf-purchase .price{font-size:22px}
  .sf-purchase .btn{padding-inline:10px}
 }
 .sf-preview-label{display:flex;align-items:center;justify-content:center;gap:8px;padding:10px 12px;font-size:12px;letter-spacing:.04em;background:var(--teal);color:var(--paper)}
 .sf-viewer{border:1px solid var(--gold);padding:0;background:var(--ink);color:var(--paper);width:min(96vw,1500px);max-width:96vw;height:92vh;height:92dvh;max-height:92vh;max-height:92dvh;overflow:hidden;margin:auto}
 .sf-viewer[open]{display:flex;flex-direction:column}
 .sf-viewer::backdrop{background:rgba(8,15,16,.9)}
 .sf-viewer-bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 16px;background:var(--teal);border-bottom:1px solid var(--gold)}
 .sf-viewer-title{flex:1;min-width:0;font-size:14px;font-weight:bold;overflow-wrap:anywhere}
 .sf-viewer-bar button{background:var(--paper);color:var(--ink);padding:8px 13px;font-size:13px;min-height:40px}
 .sf-viewer-body{flex:1;min-height:0;overflow:auto;padding:12px;display:grid;place-items:center;overscroll-behavior:contain}
 .sf-viewer-body img{display:block;max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;min-width:0;min-height:0}
 .sf-viewer-body:not(.zoomed){grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,1fr)}
 .sf-viewer-body.zoomed{display:block}
 .sf-viewer-body.zoomed img{max-width:none;max-height:none;margin:auto}
 @media(max-width:600px){.sf-viewer{width:98vw;max-width:98vw;height:94dvh;max-height:94dvh}.sf-viewer-bar{padding:8px;gap:8px}.sf-viewer-title{flex-basis:100%}.sf-viewer-body{padding:6px}}
 `;
 document.head.append(css);
 const dialog=document.createElement('dialog');
 dialog.className='sf-viewer';
 dialog.setAttribute('aria-labelledby','sfViewerTitle');
 dialog.innerHTML='<div class="sf-viewer-bar"><span class="sf-viewer-title" id="sfViewerTitle"></span><button type="button" id="sfViewerZoom" aria-pressed="false">Zoom in +</button><button type="button" id="sfViewerClose" aria-label="Close enlarged preview">Close ×</button></div><div class="sf-viewer-body"></div>';
 document.body.append(dialog);
 const title=dialog.querySelector('.sf-viewer-title'),body=dialog.querySelector('.sf-viewer-body'),large=new Image(),zoom=dialog.querySelector('#sfViewerZoom'),dismiss=dialog.querySelector('#sfViewerClose');
 let trigger=null;
 function fit(){body.classList.remove('zoomed');large.style.width='';zoom.textContent='Zoom in +';zoom.setAttribute('aria-pressed','false');body.scrollTop=body.scrollLeft=0}
 function openPreview(img,button,name,source){trigger=button;title.textContent=name;large.alt=img.alt;large.src=source||img.currentSrc||img.src;body.append(large);fit();dialog.showModal();dismiss.focus()}
 for(const link of document.querySelectorAll('#reading-room .study-image')){
  link.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!dialog.showModal)return;
   e.preventDefault();
   openPreview(link.querySelector('img'),link,'From concept to CAD · '+link.dataset.stage,link.href);
  });
 }
 dismiss.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close()}});
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{fit();large.remove();large.removeAttribute('src');if(trigger?.isConnected)trigger.focus();trigger=null});
 zoom.addEventListener('click',()=>{if(body.classList.contains('zoomed')){fit();return}const width=large.getBoundingClientRect().width;if(!width)return;body.classList.add('zoomed');large.style.width=Math.ceil(Math.max(width*2,large.naturalWidth))+'px';zoom.textContent='Fit to screen';zoom.setAttribute('aria-pressed','true')});
 const originalDetail=detail;
 detail=function(id){
  originalDetail(id);
  if(!get(id)?.active)return;
  const product=document.querySelector('#modalContent .detail');
  const img=product?.querySelector(':scope > img');
  if(!img)return;
  const panel=document.createElement('div');
  panel.className='sf-preview-panel';
  img.before(panel);
  const button=document.createElement('button');
  button.type='button';
  button.className='sf-preview-trigger';
  button.setAttribute('aria-label','Enlarge '+img.alt);
  button.setAttribute('aria-haspopup','dialog');
  const label=document.createElement('span');
  label.className='sf-preview-label';
  label.textContent='⤢  Click to enlarge preview';
  button.append(img,label);
  button.addEventListener('click',()=>openPreview(img,button,get(id).name));
  panel.append(button);

  // Move the existing controls so prices, bag state and click handling stay in sync.
  const price=product.querySelector('.price'),addButton=product.querySelector('[data-add]');
  if(price&&addButton){
   const row=document.createElement('div');
   row.className='sf-purchase';
   addButton.classList.remove('dark');
   row.append(price,addButton);
   panel.append(row);
   if(Object.hasOwn(setLinks,id))panel.insertAdjacentHTML('beforeend',setLinks[id]);
  }
 };
}

// First-party analytics; the checkout cookie is never used as an analytics identifier.
// GeoIP is resolved locally against DB-IP Lite (CC BY 4.0). No visitor IP is sent to a lookup service.
const analyticsNet=require('node:net');
const analyticsOs=require('node:os');
const analyticsZlib=require('node:zlib');
const {Transform:AnalyticsTransform}=require('node:stream');
const {execFile:analyticsExec}=require('node:child_process');
let geoReader=null,geoLoading=false;
async function loadAnalyticsGeo(){
 if(geoReader||geoLoading)return;
 geoLoading=true;
 const dir=path.join(analyticsOs.tmpdir(),'stagefold-geo-v1');
 try{
  await fs.promises.mkdir(dir,{recursive:true,mode:0o700});
  const modulePath=path.join(dir,'node_modules','mmdb-lib');
  if(!fs.existsSync(path.join(modulePath,'package.json')))await new Promise((resolve,reject)=>analyticsExec('npm',['install','--prefix',dir,'--no-save','--ignore-scripts','--no-audit','--no-fund','--omit=dev','mmdb-lib@3.0.2'],{timeout:90000,env:{PATH:process.env.PATH||'/usr/local/bin:/usr/bin:/bin',HOME:dir,NPM_CONFIG_CACHE:path.join(dir,'cache'),NPM_CONFIG_REGISTRY:'https://registry.npmjs.org/'}},err=>err?reject(err):resolve()));
  const {Reader}=require(modulePath);
  const month=new Date().toISOString().slice(0,7),file=path.join(dir,'dbip-city-lite-'+month+'.mmdb');
  if(!fs.existsSync(file)){
   const response=await fetch('https://download.db-ip.com/free/dbip-city-lite-'+month+'.mmdb.gz',{signal:AbortSignal.timeout(180000),redirect:'error'});
   if(!response.ok||!response.body)throw Error('database unavailable');
   let bytes=0;const cap=new AnalyticsTransform({transform(chunk,enc,cb){bytes+=chunk.length;cb(bytes>250*1024*1024?Error('database exceeds limit'):null,chunk)}});
   const tmp=file+'.partial';
   try{await pipeline(Readable.fromWeb(response.body),analyticsZlib.createGunzip(),cap,fs.createWriteStream(tmp,{mode:0o600}));await fs.promises.rename(tmp,file)}catch(e){await fs.promises.rm(tmp,{force:true});throw e}
  }
  geoReader=new Reader(await fs.promises.readFile(file));
  console.log('SF_ANALYTICS GeoIP database ready: DB-IP City Lite '+month);
 }catch(e){console.warn('SF_ANALYTICS GeoIP unavailable; recording location as unknown');}
 finally{geoLoading=false}
}
function analyticsLocation(req){
 try{
  // Render ingress provides these client-IP headers; do not trust arbitrary leftmost XFF.
  const ip=String(req.headers['cf-connecting-ip']||req.headers['true-client-ip']||'').trim();
  if(!geoReader||!analyticsNet.isIP(ip))return {};
  const found=geoReader.get(ip);if(!found)return {};
  const clean=v=>typeof v==='string'?v.slice(0,100).replace(/[\u0000-\u001f\u007f]/g,''):'';
  return {city:clean(found.city?.names?.en),state:clean(found.subdivisions?.[0]?.names?.en),country:clean(found.country?.iso_code)};
 }catch{return {}}
}
function analyticsCookie(req,name){return (req.headers.cookie||'').match(new RegExp('(?:^|;\\s*)'+name+'=([a-f0-9]{32})(?:;|$)'))?.[1]}
const analyticsPages=new Set(['storefront','order_confirmation','order_recovery']);
const analyticsEvents=new Set(['page_view','product_view','add_to_cart']);
const scenicSearch=require('./scenic-search.cjs');
const analyticsCookieValue=(name,id,age)=>name+'='+id+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+age;
// Attribution accepts only predefined campaign labels and broad platform categories.
const attributionCampaigns=[...new Set([...Object.keys(PRODUCTS),'launch','shaker-chair','burgundy-wingback-chair','victorian-cane-chair','bentwood-chair','floral-archive','art-deco-railings','historic-london-storefronts','free-sample','chairs','sofas','tables','bookcases','cabinets-and-storage','light-fixtures','decorative-details','outdoor-furniture','analytics-verification','heycatch'].map(s=>s.toLowerCase().replace(/_/g,'-')))];
function normalizeTraffic(d,campaigns){
 const clean=(v)=>typeof v==='string'&&v.length<=80?v.trim().toLowerCase().replace(/_/g,'-'):'';
 const sources=['x','instagram','pinterest','facebook','google','bing','duckduckgo','linkedin','threads','tiktok','reddit','youtube','newsletter','email','chatgpt'];
 const media=['organic','social','email','referral','paid-social','paid-search','cpc'];
 const referrals=[...sources,'internal','other-external'];
 const given=clean(d?.utm_source), utm_source=sources.includes(given)?given:null;
 const medium=clean(d?.utm_medium), utm_medium=media.includes(medium)?medium:null;
 const campaign=clean(d?.utm_campaign), utm_campaign=campaigns.includes(campaign)?campaign:null;
 const ref=clean(d?.referrer),referrer=referrals.includes(ref)?ref:null;
 const traffic_source=utm_source||(given?'other-tagged':(referrer&&referrer!=='internal'?referrer:'direct-or-unknown'));
 return {traffic_source,utm_source,utm_medium,utm_campaign,referrer};
}
function coarseReferrer(raw){
 try{
  const host=new URL(raw).hostname.toLowerCase().replace(/\.$/,'');
  const is=(domain)=>host===domain||host.endsWith('.'+domain);
  if(is('digitaldesignsupply.com')||is('stagefold-checkout-sandbox.onrender.com'))return 'internal';
  if(is('instagram.com'))return 'instagram';
  if(is('pinterest.com')||is('pin.it')||/^([a-z0-9-]+\.)?pinterest\.(?:[a-z]{2}|co\.[a-z]{2})$/.test(host))return 'pinterest';
  if(is('facebook.com')||is('fb.com'))return 'facebook';
  if(is('google.com')||/(^|\.)google\.(?:[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host))return 'google';
  if(is('bing.com'))return 'bing';if(is('duckduckgo.com'))return 'duckduckgo';
  if(is('linkedin.com'))return 'linkedin';if(is('threads.net')||is('threads.com'))return 'threads';
  if(is('tiktok.com'))return 'tiktok';if(is('reddit.com'))return 'reddit';
  if(is('youtube.com')||is('youtu.be'))return 'youtube';if(is('chatgpt.com'))return 'chatgpt';
  return 'other-external';
 }catch{return null}
}
function analyticsDevice(ua){
 return /ipad|tablet|android(?!.*mobile)/i.test(ua)?'tablet':/iphone|ipod|android|mobile/i.test(ua)?'mobile':/windows|macintosh|x11|linux|cros/i.test(ua)?'desktop':'unknown';
}
function analyticsScript(){
 const guidePaths=infoPages.map(g=>g.path);
 // Keep retired order records on the server, out of the public page source.
 const campaigns=attributionCampaigns.filter(id=>id!=='sample'&&id!=='free-sample');
 const products=Object.values(PRODUCTS).filter(p=>p.id!=='sample');
 return '('+analyticsBrowser.toString()+')('+JSON.stringify(campaigns)+','+normalizeTraffic.toString()+','+coarseReferrer.toString()+','+JSON.stringify(Object.fromEntries(products.map(p=>[p.id,[p.name,p.amount]]))).replaceAll('<','\\u003c')+','+JSON.stringify(guidePaths)+','+scenicSearch.classify.toString()+','+scenicSearch.start+','+scenicSearch.end+');';
}
async function receiveAnalytics(req,res){
 const finish=()=>{res.writeHead(204,headers);res.end()};
 if(!sameStoreOrigin(req)||req.headers['sec-gpc']==='1'||req.headers.dnt==='1'||req.headers['sec-fetch-site']==='cross-site'||/bot|crawler|spider|headless|preview/i.test(req.headers['user-agent']||'')||!req.headers['user-agent'])return finish();
 const synthetic=req.headers['user-agent']==='StudioSupply-Synthetic-Monitor/1.0'&&/(?:^|;\s*)sf_internal=1(?:;|$)/.test(req.headers.cookie||'');
 if(internalTraffic(req)&&!synthetic)return finish();
 let d;try{d=await readBody(req)}catch{return finish()}
 if(synthetic){
  if(d?.synthetic!==true||d?.type!=='page_view'||d?.page!=='storefront')return finish();
  if(!allowed('analytics-synthetic:'+hash(String(req.headers['cf-connecting-ip']||req.headers['true-client-ip']||'monitor'))))return finish();
  const attribution=normalizeTraffic(d,attributionCampaigns);
  event('synthetic_analytics_attribution',{...attribution});
  return json(res,200,{version:2,...attribution});
 }
 if(!d||!analyticsEvents.has(d.type)||!analyticsPages.has(d.page)||d.type!=='page_view'&&(typeof d.id!=='string'||!Object.hasOwn(PRODUCTS,d.id)))return finish();
 const prior=analyticsCookie(req,'sf_visitor'),visitor=prior||crypto.randomBytes(16).toString('hex'),priorVisit=prior&&analyticsCookie(req,'sf_visit'),visit=priorVisit||crypto.randomBytes(16).toString('hex');
 // Rate limit event volume without retaining the raw IP. Existing checkout limits are separate.
 const now=Date.now(),bucket=Math.floor(now/60000);
 const ip=String(req.headers['cf-connecting-ip']||req.headers['true-client-ip']||'');
 if(!allowed('analytics:'+hash('analytics:'+bucket+':'+(ip||visitor))))return finish();
 res.setHeader('Set-Cookie',[analyticsCookieValue('sf_visitor',visitor,2592000),analyticsCookieValue('sf_visit',visit,1800)]);
 const location=analyticsLocation(req);
 const traffic=normalizeTraffic(d,attributionCampaigns);
 event('analytics_'+d.type,{visitor,visit,newVisit:!priorVisit,page:d.page,...(d.type==='page_view'?{}:{product:d.id}),...traffic,...scenicSearch.entry(d,traffic,priorVisit,now),device:analyticsDevice(req.headers['user-agent']),city:location.city||null,state:location.state||null,country:location.country||null});
 return finish();
}
function analyticsBrowser(campaigns,normalize,referrerCategory,products,guidePaths,classifySearch,searchStart,searchEnd){
 const owner=location.hash==='#dds-owner';
 if(owner){
  let saved=false;
  try{
   localStorage.setItem('sf-analytics-off','1');
   saved=localStorage.getItem('sf-analytics-off')==='1';
   if(saved)history.replaceState(history.state,'',location.pathname+location.search);
  }catch{}
  const note=document.createElement('div');
  note.setAttribute('role','status');
  note.style.cssText='background:#163a34;color:white;padding:14px;text-align:center;font:16px system-ui';
  note.textContent=saved?'Analytics off for this browser. Your visits are excluded.':'Analytics off for this page only. Enable site storage to remember this setting.';
  document.body.prepend(note);
 }
 const measurement='G-NQ55P0H2R8';
 let frame,ready=false,pending=[],testing=false;
 // Explicit, one-page diagnostics. Never change the stored owner preference.
 if(location.hash==='#dds-check-tag'&&location.pathname==='/'){
  const check=document.createElement('button');
  check.textContent='Send GA4 test events for this page only';
  check.style.cssText='background:#143a33;color:white;padding:16px;width:100%';
  document.body.prepend(check);
  check.onclick=()=>{
   if(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'){check.textContent='Browser privacy setting active';return}
   testing=true;check.disabled=true;check.textContent='Checking the Google tag…';
   window.addEventListener('message',e=>{
    if(frame&&e.source===frame.contentWindow&&e.origin===location.origin&&e.data==='dds-loaded')check.textContent='Google tag loaded · test mode ends on navigation';
   });
   emit('dds_tag_test');send('page_view');

  };
 }
 function emit(name,data={}){
  if(disabled()||!measurement||!['digitaldesignsupply.com','www.digitaldesignsupply.com'].includes(location.hostname))return;
  if(!frame){
   frame=document.createElement('iframe');frame.hidden=true;frame.title='Store analytics';
   frame.referrerPolicy='no-referrer';frame.src=testing?'/dds-measure#testing':'/dds-measure';
   window.addEventListener('message',e=>{
    if(!frame||e.origin!==location.origin||e.source!==frame.contentWindow||e.data!=='dds-ready'||disabled())return;
    ready=true;for(const msg of pending)frame.contentWindow.postMessage(msg,location.origin);pending=[];
   });
   document.body.appendChild(frame);
  }
  const source=traffic.referrer;
  const ref=source&&source!=='internal'&&source!=='other-external'?('https://'+new URL(document.referrer).hostname+'/'):'';
  const msg={name,data:{page_location:location.origin+location.pathname,page_title:document.title,page_referrer:ref,...data}};
  if(testing){msg.data.debug_mode=true;msg.data.page_title='DDS checkout verification';msg.data.page_location=location.origin+'/analytics-verification'}
  if(traffic.utm_source)msg.data.campaign_source=traffic.utm_source;
  if(traffic.utm_medium)msg.data.campaign_medium=traffic.utm_medium;
  if(traffic.utm_campaign)msg.data.campaign_name=traffic.utm_campaign;
  if(ready)frame.contentWindow.postMessage(msg,location.origin);else pending.push(msg);
 }
 function commerce(name,ids,extra={}){
  const items=ids.filter(key=>Object.hasOwn(products,key)).map(key=>({item_id:key,item_name:products[key][0],price:products[key][1]/100,quantity:1}));
  if(items.length)emit(name,{currency:'USD',value:items.reduce((n,p)=>n+Math.round(p.price*100),0)/100,items,...extra});
 }
 // Keep the native download for browsers without JS. Count only a complete response.
 const sampleLink=document.getElementById('armchair-download');
 if(sampleLink&&typeof URL.createObjectURL==='function')sampleLink.addEventListener('click',async e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  if(sampleLink.hasAttribute('aria-busy'))return;
  const status=sampleLink.closest('aside').querySelector('[role=status]');
  sampleLink.setAttribute('aria-busy','true');
  status.textContent='Downloading…';
  try{
   const response=await fetch(sampleLink.href);
   if(!response.ok||response.headers.get('content-type')!=='application/zip')throw Error();
   const blob=await response.blob();
   if(!blob.size||blob.size!==Number(response.headers.get('content-length')))throw Error();
   const a=document.createElement('a');
   a.href=URL.createObjectURL(blob);a.download=sampleLink.download;
   document.body.appendChild(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(a.href),60000);
   status.textContent='';
   try{emit('file_download',{file_name:a.download,file_extension:'zip'})}catch{}
  }catch{status.textContent='The download didn’t finish. Please try again.'}
  finally{sampleLink.removeAttribute('aria-busy')}
 });
 window.ddsCheckout=ids=>commerce('begin_checkout',ids);

 let queue=Promise.resolve();
 const params=new URLSearchParams(location.search);
 const traffic=normalize({utm_source:params.get('utm_source'),utm_medium:params.get('utm_medium'),utm_campaign:params.get('utm_campaign'),referrer:referrerCategory(document.referrer)},campaigns);
 // Send only the normalized categories; unknown tagged traffic is represented without its original value.
 const outbound={utm_source:traffic.utm_source||(traffic.traffic_source==='other-tagged'?'other-tagged':null),utm_medium:traffic.utm_medium,utm_campaign:traffic.utm_campaign,referrer:traffic.referrer};
 function disabled(){try{return owner||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||(!testing&&(navigator.webdriver===true||localStorage.getItem('sf-analytics-off')==='1'))}catch{return true}}
 function send(type,id='',page='storefront'){
  if(disabled())return;
  try{
   if(type==='page_view')emit('page_view');
   if(type==='product_view'||type==='add_to_cart')commerce(type==='product_view'?'view_item':'add_to_cart',[id]);
  }catch{}
  if(testing)return;
  const now=Date.now();
  const searchEntry=type==='page_view'&&page==='storefront'&&now>=searchStart&&now<searchEnd
   ?classifySearch(document.referrer,location.pathname,params):undefined;
  queue=queue.catch(()=>{}).then(()=>fetch('/api/analytics',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({type,id,page,...outbound,searchEntry}),keepalive:true})).catch(()=>{});
 }
 window.sfAnalytics=send;
 window.ddsAnalyticsAllowed=()=>!testing&&!disabled();
 // Count each step once. A jump straight past Shop, or scrolling back up
 // until the heading leaves the bottom of the viewport, isn't a pass.
 const shopHeading=location.pathname==='/'&&document.querySelector('#shop .shop-heading');
 if(shopHeading&&!disabled()&&!document.querySelector('meta[name="dds-internal"]')&&'IntersectionObserver' in window){
  let seen=false;
  const observer=new IntersectionObserver(entries=>{
   if(document.hidden)return;
   for(const entry of entries){
    if(!seen&&entry.isIntersecting&&entry.intersectionRatio>=0.25){
     seen=true;
     emit('shop_header_view');
    }else if(seen&&!entry.isIntersecting&&entry.boundingClientRect.bottom<=0){
     observer.disconnect();
     document.removeEventListener('visibilitychange',observeShop);
     emit('shop_header_pass');
     break;
    }
   }
  },{threshold:[0,0.25]});
  function observeShop(){if(document.hidden)observer.disconnect();else observer.observe(shopHeading)}
  document.addEventListener('visibilitychange',observeShop);
  observeShop();
 }
 // One exposure per page. GA4 can group faq_view and purchase by session.
 const faq=location.pathname==='/'&&document.getElementById('faq');
 if(faq&&!disabled()&&!document.querySelector('meta[name="dds-internal"]')&&'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   if(document.hidden||!entries.some(e=>e.isIntersecting&&e.intersectionRatio>=0.25))return;
   observer.disconnect();
   document.removeEventListener('visibilitychange',observeFaq);
   emit('faq_view');
  },{threshold:0.25});
  function observeFaq(){if(document.hidden)observer.disconnect();else observer.observe(faq)}
  document.addEventListener('visibilitychange',observeFaq);
  observeFaq();
 }
 const button=document.getElementById('sf-analytics-toggle');
 if(button){const label=()=>{button.textContent=disabled()?'Analytics off':'Opt out of analytics'};label();button.addEventListener('click',()=>{try{localStorage.setItem('sf-analytics-off','1')}catch{}pending=[];frame?.remove();frame=null;label()})}
 if(location.pathname==='/checkout/return'){
  send('page_view','','order_confirmation');
  const order=document.getElementById('dds-order');
  if(order&&!disabled()){
   const ids=order.dataset.items.split(','),tx=order.dataset.order;
   const key='dds-purchase-'+tx;
   if(!localStorage.getItem(key)&&order.dataset.purchase==='yes'){
    commerce('purchase',ids,{transaction_id:tx});localStorage.setItem(key,'1');
   }
   document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="/download?"]');if(!a)return;
    const file=a.parentElement.querySelector('span')?.firstChild?.textContent||'order.zip';
    emit('file_download',{file_name:file,file_extension:file.split('.').pop()});
   },true);
  }
 }
 else if(location.pathname==='/custom-request')send('page_view');
 else if(location.pathname==='/recover')send('page_view','','order_recovery');
 else if(/^\/products\/[a-z0-9-]+$/.test(location.pathname)){send('page_view');send('product_view',location.pathname.split('/')[2])}
 else if(guidePaths.includes(location.pathname))send('page_view');
}
const analyticsNotice='<p style="font:12px/1.5 Arial,sans-serif;text-align:center;padding:12px 24px;color:inherit">Digital Design Supply uses Google Analytics 4 for traffic sources, page and product views, cart actions, checkout, purchases and download clicks. Google Analytics uses cookies for up to 30 days. HeyCatch uses a browser identifier to measure visits, clicks, campaign referrals, purchases and custom requests. We use a customer code to link purchases and requests without sending your email address to HeyCatch. We also use first-party analytics for page views and visits with approximate city, state and country; analytics cookies expire after 30 days or 30 minutes of inactivity for visits. Broad referral source, approved campaign tags and device type may also be recorded. For search visits, we may record whether the search was about scenic design or led to our set design page. We do not save your search terms. We do not store raw IP addresses, full referrer URLs or arbitrary query values in analytics records. <button id="sf-analytics-toggle" type="button" style="font:inherit;text-decoration:underline;background:transparent;color:inherit;border:0;cursor:pointer">Opt out of analytics</button> · IP geolocation by <a href="https://db-ip.com" rel="noreferrer">DB-IP</a>.</p>';


/* Customer-facing aliases never replace the original Dropbox filenames, IDs or byte sizes. */
function customerFilename(file){
 // The archive keeps its original storage name for order verification.
 if(file.file===PRODUCTS.sample.files[0].file)return 'Digital_Design_Supply_Archive.zip';
 const name=String(file.filename);
 if(name.endsWith('_DDS.zip'))return 'Digital_Design_Supply_'+name.slice(0,-8)+'.zip';
 return /^Stagefold_/i.test(name)?name.replace(/^Stagefold_/i,'Digital_Design_Supply_'):'Digital_Design_Supply_'+name.replace(/\s+/g,'_');
}
/* The public brand panels are composed from the original catalog art with typography
   over just the old title area. The downloadable originals remain byte-for-byte intact. */
const CENTRAL_PREVIEWS=Object.freeze({"london":{"file":"id:PVbe0j3d8MEAAAAAAAA9CA","filename":"Historic_London_Storefronts_Preview.webp","size":104658},"railings":{"file":"id:PVbe0j3d8MEAAAAAAAA9Bw","filename":"Art_Deco_Railings_Preview.webp","size":129588},"gold":{"file":"id:PVbe0j3d8MEAAAAAAAA9Bg","filename":"Gold_Acanthus_Ornaments_Preview.webp","size":105594},"marble":{"file":"id:PVbe0j3d8MEAAAAAAAA9BQ","filename":"Deep_Teal_Marble_Preview.webp","size":16336}});
// Header positions are in the full-resolution reference sheets' original coordinates.
function furniturePreview(source,ink) {
 return {source,width:2400,height:1920,overlay:'<rect x="124" y="42" width="760" height="50" fill="#f5f0ea"/><text x="140" y="78" font-family="Arial,sans-serif" font-size="26" font-weight="700" letter-spacing="1" fill="'+ink+'">DIGITAL DESIGN SUPPLY  /  FURNITURE</text>'};
}
const BRANDED_PREVIEW=Object.freeze({
 [BENTWOOD_LISTING.id]:{source:BENTWOOD_PREVIEW,width:2000,height:1600,overlay:'<rect x="104" y="32" width="640" height="42" fill="#f3eee8"/><text x="118" y="60" font-family="Arial,sans-serif" font-size="22" font-weight="700" letter-spacing=".8" fill="#65442f">DIGITAL DESIGN SUPPLY  /  FURNITURE</text>'},
 [CLUB_LISTING.id]:furniturePreview(CLUB_PREVIEW,'#78401b'),
 [CANE_LISTING.id]:furniturePreview(CANE_PREVIEW,'#78401b'),
 [WINGBACK_LISTING.id]:furniturePreview(WINGBACK_PREVIEW,'#65182c'),
 [CHAIR_LISTING.id]:{source:CHAIR_PREVIEW,width:2200,height:1740,overlay:'<rect x="50" y="35" width="800" height="46" fill="#f4f1ea"/><text x="66" y="65" font-family="Arial,sans-serif" font-size="23" font-weight="700" letter-spacing=".8" fill="#696b65">DIGITAL DESIGN SUPPLY  /  REFERENCE MODEL 01</text>'},
 'london':{width:850,height:850,overlay:'<rect x="0" y="12" width="850" height="30" fill="#efe6d6"/><text x="425" y="35" text-anchor="middle" font-family="Arial,sans-serif" font-size="20" fill="#263c3d">DIGITAL DESIGN SUPPLY | HISTORIC LONDON STOREFRONTS</text>'},


 'floral-archive':{source:FLORAL_ARCHIVE_PREVIEW,width:2000,height:2913,overlay:'<rect x="42" y="27" width="1880" height="68" fill="#f3efe6"/><text x="58" y="88" font-family="Arial,sans-serif" font-weight="700" font-size="55" fill="#1d3334">DIGITAL DESIGN SUPPLY / FLORAL WALLPAPERS</text>'}
});
// Dedicated, pre-framed collection thumbnails: no viewport/container units or clipped HTML images.
const BOOKCASE_COLLECTION_CROPS=Object.freeze({
 [CHERRY_SLAT.id]:{source:SOFA_ART[CHERRY_SLAT.image],width:1800,height:1500,crop:[55,300,1130,1000]},
 [STAGGERED_GRID.id]:{source:SOFA_ART[STAGGERED_GRID.image],width:1800,height:1500,crop:[58,270,915,1045]},
 [EIGHT_BAY.id]:{source:SOFA_ART[EIGHT_BAY.image],width:1800,height:1500,crop:[45,303,1020,974]},
 [WALNUT_DIVIDER.id]:{source:SOFA_ART[WALNUT_DIVIDER.image],width:1800,height:1500,crop:[265,285,565,620]},
 [STEEL_PINE_BOOKCASE.id]:{source:SOFA_ART[STEEL_PINE_BOOKCASE.image],width:1800,height:1500,crop:[307,282,484,624]},
 [HONEY_ACACIA.id]:{source:SOFA_ART[HONEY_ACACIA.image],width:1800,height:1500,crop:[64,282,1212,624]},
 [STEEL_PINE_MEDIA.id]:{source:SOFA_ART[STEEL_PINE_MEDIA.image],width:1800,height:1500,crop:[64,282,1212,624]},
 [STEEL_PINE_SET.id]:{source:SOFA_ART[STEEL_PINE_SET.image],width:1800,height:1500,crop:[64,282,1212,624]},
 [NARROW_STEEL_PINE_BOOKCASE.id]:{source:SOFA_ART[NARROW_STEEL_PINE_BOOKCASE.image],width:1800,height:1500,crop:[337,282,424,624]},
 [HALF_MOON.id]:{source:SOFA_ART[HALF_MOON.image],width:1800,height:1500,crop:[50,290,1015,1000]},
 [SUNMORY.id]:{source:SOFA_ART[SUNMORY.image],width:1800,height:1500,crop:[130,290,545,1010]}
});
// New items use backend/build-product-previews.cjs. See AGENTS.md.
const multiView=require('./product-previews.cjs').createPreviews();
const previewUrl=(id,src)=>{
 const revision=multiView.get(id)?.revision;
 if(revision)return src+'?v='+revision;
 return (id===DOCKSTA.id||id===MANGO_CONSOLE.id)?src+'?v=2':src;
};
const TABLE_COLLECTION_CROPS=Object.freeze({
 [ASH_TABLE_200.id]:{tile:'/preview/tiles/'+ASH_TABLE_200.id+'-672x560.webp',width:1800,height:1500,crop:[44,205,1712,1100]},
 [ASH_TABLE.id]:{tile:'/preview/tiles/'+ASH_TABLE.id+'-672x560.webp',width:1800,height:1500,crop:[115,100,1570,1300]},
 [RECTANGULAR_EUCALYPTUS.id]:{tile:'/preview/tiles/'+RECTANGULAR_EUCALYPTUS.id+'-672x560.webp',width:1800,height:1500,crop:[49,443,1136,700]},
 [EUCALYPTUS_TABLE.id]:{tile:'/preview/tiles/'+EUCALYPTUS_TABLE.id+'-672x560.webp',width:1800,height:1500,crop:[49,272,1136,1042]},
 [DOCKSTA.id]:{tile:'/preview/tiles/'+DOCKSTA.id+'-672x560.webp',width:1800,height:1500,crop:[102,316,1064,996]},
 [ANTINOMIA.id]:{source:SOFA_ART[ANTINOMIA.image],width:1800,height:1500,crop:[50,435,1160,730]},
 [PINE_BEDSIDE.id]:{tile:'/preview/tiles/'+PINE_BEDSIDE.id+'-672x560.webp',width:1800,height:1500,crop:[314,282,468,624]},
 [OVAL_VANITY.id]:{tile:'/preview/tiles/'+OVAL_VANITY.id+'-672x560.webp',width:1800,height:1500,crop:[321,282,456,624]},
 [OAK_CONSOLE.id]:{source:SOFA_ART[OAK_CONSOLE.image],width:1800,height:1500,crop:[65,295,1096,598]},
 [PINE_CONSOLE.id]:{source:SOFA_ART[PINE_CONSOLE.image],width:1800,height:1500,crop:[65,295,1096,598]},
 [LYNCOHOME.id]:{source:SOFA_ART[LYNCOHOME.image],width:1800,height:1500,crop:[40,405,855,623]},
 [CORVUS.id]:{source:SOFA_ART[CORVUS.image],width:1800,height:1500,crop:[40,465,1180,670]},
 [PATIO_TABLE.id]:{source:SOFA_ART[PATIO_TABLE.image],width:2400,height:1920,crop:[109,464,1380,1090]},
 [CARVER_NERO.id]:{source:SOFA_ART[CARVER_NERO.image],width:2016,height:1680,crop:[46,484,1060,912]},
 [CARVER_TEAK.id]:{source:SOFA_ART[CARVER_TEAK.image],width:2016,height:1680,crop:[46,484,1060,912]}
});
const SOFA_COLLECTION_CROPS=Object.freeze({
 [CEMENT_62.id]:{tile:'/preview/tiles/'+CEMENT_62.id+'-672x560.webp',width:1800,height:1500,crop:[64,282,970,624]},
 [CEMENT_73.id]:{tile:'/preview/tiles/'+CEMENT_73.id+'-672x560.webp',width:1800,height:1500,crop:[64,282,974,624]},
 [CEMENT_83.id]:{tile:'/preview/tiles/'+CEMENT_83.id+'-672x560.webp',width:1800,height:1500,crop:[64,282,1068,624]},
 [CEMENT_93.id]:{tile:'/preview/tiles/'+CEMENT_93.id+'-672x560.webp',width:1800,height:1500,crop:[64,282,1161,624]},
 [CEMENT_105.id]:{tile:'/preview/tiles/'+CEMENT_105.id+'-672x560.webp',width:1800,height:1500,crop:[64,282,1237,624]},
 [BONDHOLMEN_LOVESEAT.id]:{tile:'/preview/tiles/'+BONDHOLMEN_LOVESEAT.id+'-672x560.webp',width:1800,height:1500,crop:[60,305,1120,990]},
 [CHESTNUT_LOVESEAT.id]:{source:SOFA_ART[CHESTNUT_LOVESEAT.image],width:1800,height:1500,crop:[60,305,1120,990]},
 [ROUND_ARM_SOFA.id]:{tile:'/preview/tiles/'+ROUND_ARM_SOFA.id+'-672x560.webp',width:1800,height:1500,crop:[247,283,1306,697]},
 [CREAM_CHAISE.id]:{source:SOFA_ART[CREAM_CHAISE.image],width:1800,height:1500,crop:[64,282,982,624]},
 [LOW_ARM_SECTIONAL.id]:{source:SOFA_ART[LOW_ARM_SECTIONAL.image],width:1800,height:1500,crop:[98,290,1604,700]},
 [BLUE_CHAISE.id]:{source:SOFA_ART[BLUE_CHAISE.image],width:1800,height:1500,crop:[60,305,1120,990]},
 [CHESTNUT_SOFA.id]:{source:SOFA_ART[CHESTNUT_SOFA.image],width:1800,height:1500,crop:[60,305,1120,990]},
 [SPOOL202.id]:{source:SOFA_ART[SPOOL202.image],width:1800,height:1500,crop:[1020,490,380,172]},
 [FLOWS.id]:{source:SOFA_ART[FLOWS.image],width:1800,height:1500,crop:[1020,486,380,185]},
 [SECTIONAL_LISTING.id]:{source:SECTIONAL_REFERENCE,width:2400,height:1920,crop:[72,692,1228,614]},
 [TUFTED_LISTING.id]:{source:TUFTED_REFERENCE,width:2400,height:1920,crop:[1337,466,368,184]},
 [SOFA_LISTING.id]:{source:SOFA_PREVIEW,width:2400,height:1920,crop:[1337,466,368,184]}
});
function previewSvg(source,spec){
 if(!/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(source))throw Error('Invalid public catalog art');
 if(spec.crop){
  const [x,y,w,h]=spec.crop;
  return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+h+'" viewBox="'+[x,y,w,h].join(' ')+'"><image width="'+spec.width+'" height="'+spec.height+'" xlink:href="'+source+'"/></svg>';
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+spec.width+'" height="'+spec.height+'" viewBox="0 0 '+spec.width+' '+spec.height+'"><image width="'+spec.width+'" height="'+spec.height+'" href="'+source+'"/>'+spec.overlay+'</svg>';
}
// Public previews only: allowlisted file descriptors, never customer deliveries.
const PUBLIC_PREVIEW_LIMIT=48*1024*1024;
function publicPreviewReason(e){
 const m=String(e?.message||'');
 if(/^(Delivery file mismatch|Wrong delivery file|Catalog preview size mismatch|Catalog preview truncated)$/.test(m))return m;
 const httpStatus=/^Dropbox (?:token exchange|metadata|download) failed HTTP ([0-9]{3})$/.exec(m);
 if(httpStatus)return 'Dropbox HTTP '+httpStatus[1];
 return e?.name==='TimeoutError'||e?.name==='AbortError'?'preview timeout':e?.name==='TypeError'?'preview transport or stream failure':'preview upstream or stream failure';
}
function createPublicPreviewCache(storage,download,{now=Date.now,wait=pause,ttl=3600000,maxStale=86400000,maxBytes=PUBLIC_PREVIEW_LIMIT,log=event}={}){
 const entries=new Map(),pending=new Map(),cooldown=new Map(),queue=[];
 let total=0,active=0;
 const key=f=>[f.file,f.size,f.filename].join('|');
 function remove(k){const old=entries.get(k);if(old){total-=old.bytes.length;entries.delete(k)}}
 function schedule(fn){return new Promise((resolve,reject)=>{queue.push({fn,resolve,reject});pump()})}
 function pump(){while(active<4&&queue.length){const job=queue.shift();active++;Promise.resolve().then(job.fn).then(job.resolve,job.reject).finally(()=>{active--;pump()})}}
 async function read(f){
  if(!Number.isSafeInteger(f.size)||f.size<=0||f.size>maxBytes||!/\.(?:jpg|jpeg|png|webp)$/i.test(f.filename))throw Error('Invalid public preview descriptor');
  const token=await storage([f]),body=await download(f,token),chunks=[];
  let size=0;
  for await(const chunk of Readable.fromWeb(body)){size+=chunk.length;if(size>f.size)throw Error('Catalog preview size mismatch');chunks.push(chunk)}
  if(size!==f.size)throw Error('Catalog preview truncated');
  return Buffer.concat(chunks,size);
 }
 function refresh(f,k){
  if(pending.has(k))return pending.get(k);
  const task=schedule(async()=>{
   for(let attempt=0;attempt<2;attempt++){
    try{
     const bytes=await read(f);
     remove(k);while(total+bytes.length>maxBytes&&entries.size)remove(entries.keys().next().value);
     const entry={bytes,stored:now(),etag:'"'+crypto.createHash('sha256').update(bytes).digest('hex')+'"'};
     entries.set(k,entry);total+=bytes.length;cooldown.delete(k);
     if(attempt||previousFailure)log('public_preview_recovered',{preview:f.filename});
     return entry;
    }catch(e){
     const reason=publicPreviewReason(e);
     const permanent=/mismatch|wrong delivery file|Dropbox HTTP (?:400|401|403|404|409)/i.test(reason)||e.message==='Invalid public preview descriptor';
     if(attempt===0&&!permanent){log('public_preview_retry',{preview:f.filename,reason});await wait(400);continue}
     cooldown.set(k,now()+3000);log('public_preview_origin_failure',{preview:f.filename,reason});throw e;
    }
   }
  });
  const previousFailure=cooldown.has(k);
  pending.set(k,task);task.then(()=>pending.delete(k),()=>pending.delete(k));return task;
 }
 async function get(f){
  const k=key(f),cached=entries.get(k),age=cached?now()-cached.stored:Infinity;
  if(cached&&age<=maxStale){
   entries.delete(k);entries.set(k,cached);
   if(age<=ttl)return {...cached,status:'HIT'};
   if(!pending.has(k)&&now()>=(cooldown.get(k)||0))refresh(f,k).catch(()=>{});
   return {...cached,status:'STALE'};
  }
  if(cached)remove(k);
  if(!pending.has(k)&&now()<(cooldown.get(k)||0))throw Error('Preview origin temporarily unavailable');
  const entry=await refresh(f,k);return {...entry,status:'MISS'};
 }
 return {get};
}
async function brandedPreview(id,cache,spec=BRANDED_PREVIEW[id]){
 const entry=spec.tile?tileAssets.get(spec.tile):await cache.get(spec.source||CENTRAL_PREVIEWS[id]);
 const mime=spec.source?'jpeg':'webp';
 const svg=Buffer.from(previewSvg('data:image/'+mime+';base64,'+entry.bytes.toString('base64'),spec));
 return {...entry,bytes:svg,etag:'"'+crypto.createHash('sha256').update(svg).digest('hex')+'"'};
}
// Only public, relabeled preview sheets. Keep the existing URLs and remote fallback.
const localCards=new Map();
for(const filename of fs.readdirSync(path.join(__dirname,'cards'))){
 const route='/preview/'+filename;
 if(!/^[a-z0-9-]+[.]jpg$/.test(filename)||!Object.hasOwn(SOFA_ART,route))continue;
 const bytes=fs.readFileSync(path.join(__dirname,'cards',filename));
 localCards.set(route,{bytes,status:'HIT',etag:'"'+crypto.createHash('sha256').update(bytes).digest('hex')+'"'});
}
// Only the collection grid uses these smaller copies of the public sheets.
// Build the responsive image list once, without an image codec on the server.
const tileCollections=new Set(['chairs','sofas','tables','bookcases','cabinets-and-storage','light-fixtures','outdoor-furniture']);
const tileAssets=new Map(),tileVariants=new Map();
{
 const bytes=fs.readFileSync(path.join(__dirname,'armchair-formats.webp'));
 tileAssets.set('/preview/armchair-formats.webp',{bytes,status:'HIT',etag:'"'+crypto.createHash('sha256').update(bytes).digest('hex')+'"'});
}
for(const filename of fs.readdirSync(path.join(__dirname,'tiles'))){
 if(/^workflow-[a-z-]+\.webp$/.test(filename)){
  const bytes=fs.readFileSync(path.join(__dirname,'tiles',filename));
  tileAssets.set('/preview/tiles/'+filename,{bytes,status:'HIT',etag:'"'+crypto.createHash('sha256').update(bytes).digest('hex')+'"'});
  continue;
 }
 const match=/^([a-z0-9-]+)-(\d+)x(\d+)\.webp$/.exec(filename);
 if(!match)continue;
 const [,id,w,h]=match,src='/preview/tiles/'+filename;
 const bytes=fs.readFileSync(path.join(__dirname,'tiles',filename));
 tileAssets.set(src,{bytes,status:'HIT',etag:'"'+crypto.createHash('sha256').update(bytes).digest('hex')+'"'});
 if(!tileVariants.has(id))tileVariants.set(id,[]);
 tileVariants.get(id).push({src:previewUrl(id,src),width:Number(w),height:Number(h)});
}
// Frame only the main product on the homepage. Reuse the public 6:5
// collection tiles so these images need no additional origin fetches.
function makeTileCovers(crops){
 const covers={};
 for(const [id,crop] of crops){
  const sheet=tileAssets.get('/preview/tiles/'+id+'-672x560.webp');
  if(!sheet)continue;
  const bytes=Buffer.from(previewSvg('data:image/webp;base64,'+sheet.bytes.toString('base64'),{width:1800,height:1500,crop}));
  const url='/preview/tiles/'+id+'-cover.svg';
  tileAssets.set(url,{bytes,status:'HIT',mime:'image/svg+xml; charset=utf-8',etag:'"'+crypto.createHash('sha256').update(bytes).digest('hex')+'"'});
  covers[id]=url;
 }
 return covers;
}
const cabinetCovers=makeTileCovers([[WAVE_CREDENZA.id,[95,300,1060,565]]]);
const lightFixtureCovers=makeTileCovers([[BELL_SCONCE.id,[223,295,690,608]],[WHITE_LANTERN.id,[335,288,430,609]],[GOOSENECK_SCONCE.id,[225,301,676,604]],[MISSION_SCONCE.id,[106,285,756,952]],[CERAMIC_PENDANT.id,[65,280,1040,1040]],[ASH_PENDANT.id,[100,278,568,950]],[STOCKHOLM.id,[1064,269,494,479]],[LAUTERS.id,[110,281,460,990]],[FORSA.id,[155,278,827,978]],[GULLSUDARE.id,[61,285,1065,1025]]]);
const outdoorCovers=makeTileCovers([
 [BONDHOLMEN_ARMCHAIR.id,[90,274,800,1034]],
 [EUCALYPTUS_TABLE.id,TABLE_COLLECTION_CROPS[EUCALYPTUS_TABLE.id].crop],
 [BONDHOLMEN_LOVESEAT.id,SOFA_COLLECTION_CROPS[BONDHOLMEN_LOVESEAT.id].crop],
 [SPOOL201.id,[98,407,892,894]]
]);
function collectionTileSources(items){
 const sources={};
 for(const {id} of items){
  const variants=tileVariants.get(id);
  if(!variants)continue;
  const fallback=variants.find(v=>v.width===336)||variants[0];
  sources[id]={...fallback,srcset:variants.map(v=>v.src+' '+v.width+'w').join(', ')};
 }
 return sources;
}

// Runs in the browser. Choose the first row after filtering or sorting.
function tileAttributes(p,index,columns){
 const tile=tileSources[p.id];
 if(!tile)return 'loading="lazy" src="'+esc(image(p))+'"';
 // The sheets fit inside a 6:5 frame on phones and a wider 3:2 frame on desktop.
 const sizes='(max-width:760px) calc(45.7vw - 15px), (max-width:1150px) calc(30vw - 38px), min(18vw, 252px)';
 return `width="${tile.width}" height="${tile.height}" loading="${index<columns?'eager':'lazy'}" decoding="async" sizes="${sizes}" srcset="${tile.srcset}" src="${tile.src}" data-original="${esc(image(p))}"`;
}
function sendPublicPreview(req,res,entry,mime){
 const h={...headers,'Cache-Control':entry.status==='STALE'?'public, max-age=60, stale-if-error=86400':'public, max-age=3600, stale-while-revalidate=86400, stale-if-error=86400','Content-Type':mime,'Content-Length':String(entry.bytes.length),'ETag':entry.etag,'X-Preview-Cache':entry.status};
 if(mime.startsWith('image/svg+xml'))h['Content-Security-Policy']="default-src 'none'; img-src data:; sandbox";
 if(req.headers['if-none-match']===entry.etag){delete h['Content-Length'];res.writeHead(304,h);return res.end()}
 res.writeHead(200,h);return res.end(req.method==='HEAD'?undefined:entry.bytes);
}
function previewRecovery(){
 const attempts=new WeakMap();
 document.addEventListener('error',e=>{
  const img=e.target;if(!(img instanceof HTMLImageElement))return;
  let src;try{src=new URL(img.getAttribute('src'),location.href)}catch{return}
  if(src.origin!==location.origin||!src.pathname.startsWith('/preview/'))return;
  if(src.pathname.startsWith('/preview/tiles/')&&img.dataset.original){
   img.src=img.dataset.original;
   img.removeAttribute('srcset');
   return;
  }
  const n=attempts.get(img)||0;if(n>=3)return;
  attempts.set(img,n+1);
  setTimeout(()=>{if(!img.isConnected||img.complete&&img.naturalWidth>0)return;
   src.searchParams.set('_preview_retry',String(n+1));img.src=src.href;
  },[1200,4000,9000][n]);
 },true);
}

const feedbackInvite=`<section class="shell" aria-labelledby="feedback-title" style="margin-block:36px"><div style="display:flex;flex-wrap:wrap;gap:22px;align-items:center;justify-content:space-between;background:#17211e;color:white;border-radius:16px;padding:clamp(22px,4vw,48px)">
<div style="flex:1 1 330px"><strong style="letter-spacing:.14em;color:#d8ed79;font-size:12px">FEEDBACK</strong>
<h2 id="feedback-title" style="color:white;text-transform:none;font:700 clamp(25px,3vw,38px)/1.1 system-ui;letter-spacing:-.04em;margin:10px 0">What should we make next?</h2>
<p style="color:#e1e6de;line-height:1.5;margin:0;max-width:55ch">Request an asset, suggest a change to a listing, or tell us how the shop worked for you.</p></div>
<a href="/feedback" style="background:#d8ed79;color:#17211e;text-decoration:none;padding:15px 22px;border-radius:30px;font:bold 16px system-ui">Take the short survey <span aria-hidden="true">→</span></a></div></section>`;
const questions=[
 ['experience','How was your visit?','What worked well? What could be easier?'],
 ['requests','What would you like us to add?','A specific prop, furniture style, texture or collection…'],
 ['listings','What would make an existing listing more useful?','Name the item and suggest a file format, view, dimension or detail.'],
 ['discovery','Where did you first hear about Digital Design Supply?','Pinterest, Instagram, a search, a colleague…'],
 ['motivation','What made you want to visit?','Was there a particular image, project or problem that brought you here?']
];
const encodeFeedback=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const optionalFields=[
 ['name','Name','text','name',100],
 ['email','Email address','email','email',200],
 ['phone','Phone number','tel','tel',50],
 ['link','Website or reference link','text','url',600],
 ['order','Order number or order details','text','off',250]
];
function privateFeedback(answers,details){
 const record={'Submitted (UTC)':new Date().toISOString()};
 for(const [key,label] of [...optionalFields,...questions])record[label]=details[key]||answers[key]||'';
 const key=crypto.randomBytes(32),iv=crypto.randomBytes(12);
 const wrapped=crypto.publicEncrypt({key:"-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEApbU+KtkiaxZZCCycOc/s\nxVP1IMUu6FsDrJ6a9KZWtSSK3dk6XBgCoNITrvf/ddWkSkJUzL4WIBdjj1CuGo2m\nsDFzwlb0kIgdFWbtyMbBb0SMupVRwgmdiszu8MpvvC7IGgl6vi6f8C46spMcZwTV\n8rUymhEkqhriRaE+DJHAywHvTphTfE0GtlpXdLmd9DecQ/QzPf3GGa7hX5IGfAau\nGnja78xuLEMPR1bER8OhVc3ZLrOjtXxDcwxjkFWYkInBzJs1GOqOmp8HNMza6PB3\nb/3bDUXjSWSei9PZjQ0e2Hy2uZxQdtmdXz6CPFutbAd+Q2VJbTMwfaCTXYZjA9vH\ncwIDAQAB\n-----END PUBLIC KEY-----\n",oaepHash:'sha256'},key);
 const cipher=crypto.createCipheriv('aes-256-gcm',key,iv);
 return Buffer.concat([wrapped,iv,cipher.update(JSON.stringify(record),'utf8'),cipher.final(),cipher.getAuthTag()]).toString('base64');
}
// Survey-only CSRF protection supports browsers that omit or null the Origin header.
const surveySecret=crypto.randomBytes(32);
function surveyHost(req,publicOrigin=origin){
 const host='https://'+String(req.headers.host||'');
 return publicOrigin===storeDomain?(host===storeDomain||host===previousStore):Boolean(publicOrigin&&host===publicOrigin);
}
function surveyCookie(req){return (req.headers.cookie||'').match(/(?:^|;\s*)sf_survey=([a-f0-9]{64})(?:;|$)/)?.[1]}
function surveyToken(nonce,host){return crypto.createHmac('sha256',surveySecret).update('feedback:'+host+':'+nonce).digest('hex')}
function surveyAuthorized(req,form,publicOrigin=origin){
 if(!surveyHost(req,publicOrigin)||req.headers['sec-fetch-site']==='cross-site')return false;
 const from=req.headers.origin;
 if(from&&from!=='null'&&!sameStoreOrigin(req,publicOrigin))return false;
 const nonce=surveyCookie(req),token=form.get('_survey_token')||'';
 return Boolean(nonce&&/^[a-f0-9]{64}$/.test(token)&&crypto.timingSafeEqual(Buffer.from(token,'hex'),Buffer.from(surveyToken(nonce,req.headers.host),'hex')));
}
function survey(req,res,status=200,msg='',values={}){
 const nonce=surveyCookie(req)||crypto.randomBytes(32).toString('hex');
 res.setHeader('Set-Cookie','sf_survey='+nonce+'; Path=/feedback; HttpOnly; Secure; SameSite=Lax; Max-Age=86400');
 const csrf=surveyToken(nonce,req.headers.host);
 const optional=optionalFields.map(([key,label,type,auto,max])=>`<label>${label}<input type="${type}" name="${key}" maxlength="${max}" autocomplete="${auto}" value="${encodeFeedback(values[key]||'').replaceAll('"','&quot;')}"></label>`).join('');
 const fields=questions.map(([key,label,hint])=>`<label>${label}<textarea name="${key}" rows="2" maxlength="350" placeholder="${hint}">${encodeFeedback(values[key]||'')}</textarea></label>`).join('');
 page(res,status,`<style>label{display:block;font-weight:680;margin:20px 0}fieldset{min-width:0;margin:30px 0 22px;padding:0 18px 6px;background:#f7f8f3;border:1px solid var(--line);border-radius:12px}legend{font-weight:750;font-size:20px;line-height:1.2}textarea,input:not([hidden]){display:block;width:100%;resize:vertical;font:400 16px/1.45 system-ui;border:1px solid #8d9994;border-radius:8px;margin-top:6px;padding:12px;color:var(--ink)}textarea:focus,input:focus{outline:3px solid #739b37}textarea::placeholder{color:#646c68}.btn{cursor:pointer}</style>
 <div class="eyebrow">Digital Design Supply · Visitor survey</div><h1>Help shape the shop</h1>
 <p>Answer any one question or all five. We use your suggestions to improve the shop and choose what to make next.</p>
 <p style="font-size:14px">We send your response, including any optional details, directly to the shop owner by email through a private server log. We may summarize feedback in internal reports.</p>
 ${msg?'<p role="alert" style="color:#993322;font-weight:bold">'+msg+'</p>':''}
 <form method="post" action="/feedback" autocomplete="off"><input type="hidden" name="_survey_token" value="${csrf}"><input hidden name="website" tabindex="-1">${fields}<fieldset><legend>More details (optional)</legend><p>Want us to follow up? Leave your email or phone number. You can also share a reference link or tell us which order you’re writing about.</p><p style="font-size:14px">These details are encrypted and kept out of our reports. For order questions, a reference number is enough. Never enter payment details or passwords.</p>${optional}</fieldset><button class="btn" type="submit">Send feedback</button></form>`, 'Visitor feedback');
}
const feedbackLimits=new Map();
async function submitSurvey(req,res){
 if(!surveyHost(req)||req.headers['content-type']?.split(';')[0].trim().toLowerCase()!=='application/x-www-form-urlencoded')return survey(req,res,403,'Open the survey from the shop and try again.');
 let form;
 try{form=new URLSearchParams((await rawBody(req,36000)).toString())}catch{return survey(req,res,400,'Please shorten your answers.')}
 const answers=Object.fromEntries(questions.map(([key])=>[key,(form.get(key)||'').replace(/[\x00-\x1f\x7f\u2028\u2029]+/g,' ').trim()]));
 const details=Object.fromEntries(optionalFields.map(([key])=>[key,(form.get(key)||'').replace(/[\x00-\x1f\x7f]+/g,' ').trim()]));
 const values={...answers,...details},lines=Object.values(answers);
 if(!surveyAuthorized(req,form))return survey(req,res,403,'Your survey session expired or could not be verified. Your answers are preserved; please press Send feedback again.',values);
 if(form.get('website')||!lines.some(Boolean))return survey(req,res,422,'Please answer at least one question.',values);
 if(lines.some(s=>s.length>350)||optionalFields.some(([key,,,,max])=>details[key].length>max))return survey(req,res,422,'Please shorten your response to fit the field limits.',values);
 if(details.email&&!/^[^\s@]+@[^\s@]+$/.test(details.email))return survey(req,res,422,'Please check the email address or leave it blank.',values);
 const summary=Object.fromEntries(Object.entries(answers).map(([k,v])=>[k,/@|https?:|www\.|(?:\d[\s().-]*){7}|\b(?:\d{1,3}\.){3}\d{1,3}\b|cs_(?:test|live)_|\border\s*(?:#|number|id|no\.)/i.test(v)?'[private answer]':v]));
 const now=Date.now(),ip=req.headers['cf-connecting-ip']||String(req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',').pop().trim();
 for(const [k,until] of feedbackLimits)if(until<=now)feedbackLimits.delete(k);
 const bucket=hash('survey:'+ip),duplicate=hash(bucket+JSON.stringify(values));
 if(!feedbackLimits.has(duplicate)){
  if(feedbackLimits.has(bucket)||feedbackLimits.size>4000)return survey(req,res,429,'Please wait a minute and try again.',values);
  feedbackLimits.set(bucket,now+60000);feedbackLimits.set(duplicate,now+600000);
  // Each accepted submission has a single encrypted record for owner email delivery.
  console.log('SF_PRIVATE '+privateFeedback(answers,details));
  console.log('SF_FEEDBACK '+Buffer.from(JSON.stringify(summary)).toString('base64'));
 }
 res.writeHead(303,{...headers,Location:'/feedback/thanks'});res.end();
}
function internalTraffic(req){
 return /(?:^|;\s*)sf_internal=1(?:;|$)/.test(req.headers.cookie||'')||/bot|crawler|spider|headless|preview|facebookexternalhit|meta-externalagent|meta-externalfetcher|curl\/|wget\/|python-requests|lighthouse|uptimerobot/i.test(req.headers['user-agent']||'');
}

// Public catalog details only. Keep delivery identifiers and private paths server-side.
function productSpecs(p,mode='html') {
  // Only the public detail page needs the definition. Keep the shorter
  // summaries for product windows, search metadata and sharing.
  const lead=(summary,definition,details='')=>mode==='page'&&definition
    ? definitions.productSubject(p)+' is '+definition+details : summary+details;
  const models = [['SKP','SketchUp model'],['BLEND','Blender model'],['FBX','3D model for Cinema 4D and other apps'],['OBJ','3D model with texture files'],['MTL','Material definitions for the OBJ model']];
  const prints = [['STL','Full-size print mesh in millimeters'],['3MF','Full-size print model in millimeters']];
  const extras = [['RB','SketchUp Ruby scripts'],['JSON','Model data'],['TXT','User guide']];
  const cad = ['DXF','Front, right, rear and top views'];
  const docs = [['JPG','Collection image'],['TXT','Guide and license']];
  const specs = {
    "beige-ash-pendant-lamp":{"intro":lead("A braided cord loops through a round ash adjuster above the flared steel shade.", "a 3D model of a beige steel pendant with a braided cord and a round ash adjuster.", " Both the 700 mm and 1,800 mm drops are included. The opal bulb is a separate component."),"sizeLabel":"Model sizes","size":"Ø 380 mm × 210 mm head · 700 mm and 1,800 mm drops","download":"32.4 MB ZIP","reference":"https://www.ikea.com/us/en/p/sjoemakt-pendant-lamp-beige-ash-10595689/","referenceType":"SJÖMAKT pendant lamp","referenceStore":"IKEA","groups":[["3D models for each drop",[["SKP","SketchUp 2017 · 27 editable parts, six assemblies and ten scenes"],["BLEND","Blender 4.3 with packed ash and cord textures"],["FBX","Binary FBX with embedded textures"],["OBJ + MTL","Mesh with material definitions and two texture maps"],["GLB","Binary glTF 2.0 with embedded textures"],["DAE","COLLADA 1.4.1 with external textures"]]],["Drawings and images for each drop",[["DWG","Six orthographic views at 1:1 in inches"],["DXF","Six orthographic views at 1:1 in inches"],["PNG","Six transparent orthographic views and one perspective at 300 ppi"]]]],"previews":[["Model views","/preview/beige-ash-pendant-lamp-views.jpg"],["CAD drawings","/preview/beige-ash-pendant-lamp-cad.jpg"]],"note":"The drop runs from the ceiling to the shade rim. The 700 mm model approximates the position shown in the reference photo. The 1,800 mm model uses the listed length. Both insert at the center of the ceiling cup."},
    "upholstered-ash-dining-chair":{"intro":lead("A padded seat in a fine black and white weave sits above crossed wooden rails and tapered birch legs.","a 3D model of a dining chair with a curved ash back and a padded seat in a black and white weave."," In SketchUp, switch to the Frame scene to see the crossed seat rails and fittings."),"size":"18⅛″ W × 20⅛″ D × 31½″ H · 18⅞″ seat height","download":"31.0 MB ZIP","reference":"https://www.ikea.com/us/en/p/lisabo-chair-ash-tallmyra-white-black-90561044/","referenceType":"dining chair","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 · 30 editable parts and seven scenes"],["BLEND","Blender 4.3 · packed textures and studio lighting"],["FBX","Binary FBX with embedded textures"],["OBJ + MTL","Mesh, material definitions and three JPG textures"],["GLB","Self-contained glTF 2.0 model"]]],["Drafting and images",[["DWG","Six views at 1:1 in millimeters, individually and on a layered drawing"],["DXF","Six matching views at 1:1 in millimeters, individually and on a layered drawing"],["PNG","Seven transparent images · front, rear, left, right, top, bottom and perspective"]]]],"previews":[["Model views","/preview/upholstered-ash-dining-chair-views.jpg"],["CAD drawings","/preview/upholstered-ash-dining-chair-cad.jpg"]],"note":"Overall dimensions are 460 × 510 × 800 mm. The padded seat measures 450 × 390 mm and sits 480 mm above the floor. The frame profiles, fittings and fabric texture are based on product photographs and assembly drawings."},
    "caramel-boucle-club-chair":{"intro":lead("The 17½-inch seat and 25-inch arms help you check sightlines and side-table heights.","a caramel bouclé club chair with a tight seat and curved arms."),"sizeLabel":"Model size","size":"35″ W × 32″ D × 32″ H","download":"37.6 MB ZIP","reference":"https://www.jossandmain.com/furniture/pdp/joss-main-crestino-boucle-club-chair-j110866257.html?piid=909722227","referenceType":"accent chair","referenceStore":"Joss & Main","groups":[["3D models",[["SKP","SketchUp 2017 master with six editable groups and five saved views"],["BLEND","Blender 4.3 with packed textures"],["FBX","Binary FBX with embedded textures"],["OBJ + MTL","Mesh and materials with one linked JPG texture"],["GLB","Binary glTF 2.0 with embedded textures"],["DAE","COLLADA 1.4.1 with linked textures"]]],["Drafting and images",[["DWG","Six layered views at 1:1 in millimeters"],["DXF","Six matching views at 1:1 in millimeters"],["PNG","Six transparent orthographic views at 2 pixels per millimeter"]]],["3D printing",[["STL","Assembled mesh in millimeters"],["3MF","Assembly of six closed parts in millimeters"]]],["Documentation",[["TXT","Scale, import settings, source and licence guide"]]]],"previews":[["Model views","/preview/caramel-boucle-club-chair-views.jpg"],["CAD drawings","/preview/caramel-boucle-club-chair-cad.jpg"]],"note":"The seat, upholstered shell and four wood feet are separate SketchUp groups. Verify clearances with the physical item before fabrication."},
    "green-swivel-barrel-chair":{"intro":lead("Use the plan view to check the curved footprint in a seating layout. The seat is 18 inches high.","a green bouclé accent chair with rounded arms and a low swivel base."),"sizeLabel":"Model size","size":"34.3″ W × 32.8″ D × 26.4″ H","download":"30.9 MB ZIP","reference":"https://www.jossandmain.com/furniture/pdp/latitude-run-munehito-swivel-barrel-chair-j110820182.html?piid=1163734105","referenceType":"accent chair","referenceStore":"Joss & Main","groups":[["3D models",[["SKP","SketchUp 2017 master with two editable groups and five saved views"],["BLEND","Blender 4.3 with packed textures"],["FBX","Binary FBX with embedded textures"],["OBJ + MTL","Mesh and materials with two linked JPG textures"],["GLB","Binary glTF 2.0 with embedded textures"],["DAE","COLLADA 1.4.1 with linked textures"]]],["Drafting and images",[["DWG","Six layered views at 1:1 in millimeters"],["DXF","Six matching views at 1:1 in millimeters"],["PNG","Six transparent orthographic views at 2 pixels per millimeter"]]],["3D printing",[["STL","Assembled mesh in millimeters"],["3MF","Assembly of two closed parts in millimeters"]]],["Documentation",[["TXT","Scale, import settings, source and licence guide"]]]],"previews":[["Model views","/preview/green-swivel-barrel-chair-views.jpg"],["CAD drawings","/preview/green-swivel-barrel-chair-cad.jpg"]],"note":"The modeled seat is 24.5″ wide and 27.9″ deep. The retailer lists a 21.7″ seat depth. The model uses a uniform 4.9″ arm and back thickness. Check seating clearances against the physical chair."},
    "black-high-back-swivel-chair":{"intro":lead("The arms sit 705 mm above the floor. Use the side view to check whether they clear a desk, and the plan to allow space for the five-spoke base.","a 3D model of a black office chair with a padded high back, perforated upholstery and loop arms."),"sizeLabel":"Model size","size":"700 W × 700 D × 1165 H mm · 515 mm seat height","download":"34.2 MB ZIP","reference":"https://www.ikea.com/us/en/p/millberget-swivel-chair-murum-black-00489397/","referenceType":"office chair","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 master with 96 editable groups and eight saved views"],["BLEND","Blender 4.3 with packed textures"],["FBX","Binary FBX with embedded textures"],["OBJ + MTL","Mesh and materials with three linked PNG textures"],["GLB","Binary glTF 2.0 with embedded textures"],["DAE","COLLADA 1.4.1 with linked textures"]]],["Drafting and images",[["DWG","Six layered views at 1:1 in millimeters"],["DXF","Six matching views at 1:1 in millimeters"],["PNG","Six transparent orthographic views at 2 pixels per millimeter"]]],["3D printing",[["STL","Assembled mesh in millimeters"],["3MF","Assembly of 96 closed parts in millimeters"]]],["Documentation",[["TXT","Scale, import settings, source and licence guide"]]]],"previews":[["Model views","/preview/black-high-back-swivel-chair-views.jpg"],["CAD drawings","/preview/black-high-back-swivel-chair-cad.jpg"]],"note":"The seat is 500 mm wide and 460 mm deep. This model shows the chair at the midpoint of its 450–580 mm seat height range. The padded arms are 620 mm across and 705 mm above the floor. The upholstery contours and hardware are based on photographs."},
    "black-mesh-office-chair":{"intro":lead("The open lower frame wraps around the cushion. A ribbed lumbar pad sits behind the curved mesh back.","a 3D model of a black office chair with a curved mesh back, padded arms and a five-spoke caster base."),"sizeLabel":"Model size","size":"690 W × 660 D × 1010 H mm · 510 mm seat height","download":"35.2 MB ZIP","reference":"https://www.ikea.com/us/en/p/centerhalv-office-chair-black-10601124/","referenceType":"office chair","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 master with 88 editable groups and seven saved views"],["BLEND","Blender 4.3 with packed textures"],["FBX","Binary FBX with embedded textures"],["OBJ + MTL","Mesh and materials with two linked PNG textures"],["GLB","Binary glTF 2.0 with embedded textures"],["DAE","COLLADA 1.4.1 with linked textures"]]],["Drafting and images",[["DWG","Six layered views at 1:1 in millimeters"],["DXF","Six matching views at 1:1 in millimeters"],["PNG","Six transparent orthographic views at 2 pixels per millimeter"]]],["3D printing",[["STL","Assembled mesh in millimeters"],["3MF","Assembly of 88 closed parts in millimeters"]]],["Documentation",[["TXT","Scale, import settings, source and licence guide"]]]],"previews":[["Model views","/preview/black-mesh-office-chair-views.jpg"],["CAD drawings","/preview/black-mesh-office-chair-cad.jpg"]],"note":"IKEA lists a seat height range of 460–560 mm. This model uses the midpoint, with the seat fixed in place. The 1010 mm overall height at this setting is estimated from photographs. The seat measures 510 mm wide by 470 mm deep."},
    "curved-back-ash-dining-chair":{"intro":lead("A curved ash backrest spans two tapered birch posts. Crossed rails support a gently dished seat with exposed layers of veneer.","a 3D model of a dining chair with an ash veneer seat and backrest, tapered birch legs and crossed rails."),"size":"18.11″ W × 20.08″ D × 31.50″ H · 17.72″ seat height","download":"22.1 MB ZIP","reference":"https://www.ikea.com/us/en/p/lisabo-chair-ash-00457235/","referenceType":"dining chair","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 · 31 editable groups and seven saved views"],["BLEND","Blender 4.3 · textures packed in the file"],["FBX","Binary FBX · embedded textures"],["OBJ + MTL","Mesh and materials with four JPG texture maps"],["GLB","Binary glTF 2.0 · embedded textures"],["DAE","COLLADA 1.4.1 · linked JPG textures"]]],["Drafting and images",[["DWG","Six orthographic views at 1:1 in inches"],["DXF","Six orthographic views at 1:1 in inches"],["PNG","Six transparent orthographic views and one three-quarter perspective"]]]],"previews":[["Model views","/preview/curved-back-ash-dining-chair-views.jpg"],["CAD drawings","/preview/curved-back-ash-dining-chair-cad.jpg"]],"note":"The chair measures 460 × 510 × 800 mm. The seat is 440 mm wide, 390 mm deep and 450 mm high at the front center. Inch values are rounded conversions. The curved profiles and hardware are based on photos and assembly drawings."},
    "woven-rattan-outdoor-armchair":{"intro":lead("Brown synthetic rattan wraps the curved arms and legs of this outdoor chair.", "a 3D model of a brown synthetic rattan patio chair with curved arms and a high back.", " The open weave on the back and sides lets light through, while closely spaced strands form the seat."),"size":"24¾″ W × 28″ D × 32¼″ H · 16⅞″ seat height","download":"63.9 MB ZIP","reference":"https://www.ikea.com/us/en/p/ulvevaer-armchair-outdoor-plastic-rattan-brown-00608833/","referenceType":"armchair","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 · seven scenes and editable components"],["BLEND","Blender 4.3 · studio lighting and camera"],["FBX","Binary FBX with material colors"],["OBJ + MTL","Mesh and matching material definitions"],["GLB","Self-contained glTF 2.0 model"]]],["Drafting and images",[["DWG","Six views at 1:1 in millimeters, individually and on a layered drawing"],["DXF","Six matching views at 1:1 in millimeters, individually and on a layered drawing"],["PNG","Seven transparent images · front, rear, left, right, top, bottom and perspective"]]]],"previews":[["Model views","/preview/woven-rattan-outdoor-armchair-views.jpg"],["CAD drawings","/preview/woven-rattan-outdoor-armchair-cad.jpg"]],"note":"The chair measures 630 × 710 × 820 mm. The seat is 500 mm wide, 490 mm deep and 430 mm high. The curved frame and woven strands are modeled from photographs. The CAD drawings simplify the weave and put it on separate layers so you can hide it at smaller scales."},
    "slatted-acacia-outdoor-reclining-chair":{"intro":lead("Ten back slats and seven seat slats span a light brown acacia frame with rounded arms and exposed metal pivots.", "a 3D model of a light brown patio chair with a tall slatted back, rounded arms and folding legs.", " The chair is shown open and upright, without a cushion. The back and folding frame are fixed in this position."),"size":"23.62″ W × 27.95″ D × 41.34″ H · 16.54″ seat height","download":"29.5 MB ZIP","reference":"https://www.ikea.com/us/en/p/naemmaroe-reclining-chair-outdoor-foldable-light-brown-stained-50510301/","referenceType":"reclining chair","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 · 111 editable parts in six assemblies and eight scenes"],["BLEND","Blender 4.3 · packed wood texture"],["FBX","Binary FBX with embedded texture"],["OBJ + MTL","Mesh, material definitions and JPG wood grain"],["GLB","Binary glTF 2.0"],["DAE","COLLADA 1.4.1"]]],["Drafting and images",[["DWG","AutoCAD 2000 · six orthographic views at 1:1 in inches"],["DXF","Six orthographic views at 1:1 in inches"],["PNG","Six orthographic views and one perspective, all transparent at 2160 × 2160 px"]]]],"previews":[["Model views","/preview/slatted-acacia-outdoor-reclining-chair-views.jpg"],["CAD drawings","/preview/slatted-acacia-outdoor-reclining-chair-cad.jpg"]],"note":"The model uses the metric dimensions of 600 × 710 × 1,050 mm. The seat is 500 mm wide, 460 mm deep and 420 mm high at the front. The width converts to 23.62″, while the US reference lists 23⅜″. Frame profiles, grain and hardware are based on photos and assembly drawings."},
    "ash-dining-set":{"intro":lead("Pair either ash table with the curved-back wood chair or the upholstered chair. Both the 140 cm and 200 cm tables are included.", "a bundle of four digital models that includes 140 cm and 200 cm ash dining tables, a curved-back wood chair and an upholstered chair.", " Save $3.97 compared with buying the four packs separately for $11.96."),"download":"4 ZIPs · 89.2 MB total","groups":[["In all four packs",[["BLEND","Editable Blender scenes"],["FBX","3D interchange models"],["OBJ + MTL","Meshes, materials and textures"],["GLB","Textured glTF models"],["DXF","Full-scale orthographic drawings"],["PNG","Transparent orthographic and perspective views"],["TXT","Readme and import instructions"]]],["Both chairs and the 200 cm table",[["SKP","Native SketchUp models"],["DWG","Full-scale CAD drawings"]]],["Additional formats",[["DAE","COLLADA for both tables and the wood chair"],["RB","SketchUp Ruby generator for the 140 cm table"]]]],"previews":[["140 cm table","/products/ash-tapered-dining-table"],["200 cm table","/products/ash-tapered-dining-table-200cm"],["Wood chair","/products/curved-back-ash-dining-chair"],["Upholstered chair","/products/upholstered-ash-dining-chair"]],"note":"The 140 cm table includes a COLLADA file and a SketchUp Ruby generator in place of a native SKP. Its CAD drawings are DXF only. Digital downloads only."},
    "black-steel-and-pine-storage-bundle":{"intro":lead("Choose between 39⅜″ and 20⅛″ bookcases, a low media console or a TV console with matching shelving.","a set of four digital packs with two bookcase widths, a media console and a TV console with shelving."," Save $1.97 compared with buying all four separately for $11.96."),"download":"4 ZIPs · 170.9 MB total","groups":[["3D models",[["SKP","Four SketchUp 2017 packs"],["BLEND","Blender scenes"],["FBX","FBX models"],["OBJ + MTL","Meshes and materials"],["GLB","Binary glTF"],["DAE","COLLADA"]]],["Drafting and images",[["DWG","Six views per pack"],["DXF","Six matching views per pack"],["PNG","24 transparent orthographic views"]]],["3D printing",[["STL","Print meshes"],["3MF","Assemblies"]]],["Documentation",[["TXT","Import, source and licence notes"]]]],"previews":[["Wide bookcase views","/preview/black-steel-and-pine-bookcase-views.jpg"],["Wide bookcase CAD","/preview/black-steel-and-pine-bookcase-cad.jpg"],["Narrow bookcase views","/preview/narrow-black-steel-and-pine-bookcase-views.jpg"],["Narrow bookcase CAD","/preview/narrow-black-steel-and-pine-bookcase-cad.jpg"],["Media console views","/preview/black-steel-and-pine-media-console-views.jpg"],["Media console CAD","/preview/black-steel-and-pine-media-console-cad.jpg"],["TV console with shelving views","/preview/black-steel-and-pine-tv-console-with-shelving-views.jpg"],["TV console with shelving CAD","/preview/black-steel-and-pine-tv-console-with-shelving-cad.jpg"]],"note":"The TV combination includes a console and a separate shelving unit. Each pack is also sold individually."},
    "eucalyptus-outdoor-dining-seating-set":{"intro":lead("This set pairs a diamond-back armchair and two-seat bench with two dining tables. The round table seats four and the rectangular table seats six.", "a four-piece digital furniture bundle with a diamond-back armchair, a two-seat bench and two slatted dining tables, one round and one rectangular.", " The four packs cost $11.96 separately. Save $1.96 with the set."),"download":"4 ZIPs · 111.1 MB total","groups":[["3D models",[["SKP","Four editable SketchUp 2017 models"],["BLEND","Blender 4.3"],["FBX","Binary FBX with embedded textures"],["OBJ + MTL","Meshes, material definitions and JPG wood grain"],["GLB","Binary glTF 2.0"],["DAE","COLLADA 1.4.1"]]],["Drafting and images",[["DWG","AutoCAD 2000 · six orthographic views per piece at 1:1 in inches"],["DXF","Six orthographic views per piece at 1:1 in inches"],["PNG","28 transparent images at 2160 × 2160 px, with six orthographic views and one perspective per piece"]]]],"previews":[["Model views","/preview/eucalyptus-outdoor-dining-seating-set-views.jpg"],["CAD drawings","/preview/eucalyptus-outdoor-dining-seating-set-cad.jpg"]],"note":"The two-seat bench is the Diamond-Back Eucalyptus Outdoor Loveseat. Both seats are modeled without cushions. Digital files only."},
    "rectangular-slatted-eucalyptus-outdoor-dining-table":{"intro":lead("Four rows of 16 individual slats flank a center rail. Two diagonal braces support the split top, which has an opening for a patio umbrella.", "a 3D model of a six-seat patio table with a slatted eucalyptus top, a center umbrella hole and diagonal braces.", " The model shows the table open, with 25⅝″ of clearance beneath the apron."),"size":"92½″ L × 35⅜″ W × 29⅛″ H · 78″ × 28⅛″ between legs","download":"26.7 MB ZIP","reference":"https://www.ikea.com/us/en/p/bondholmen-table-outdoor-brown-00558197/","referenceType":"table","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 · 64 individual slats, six editable assemblies and seven scenes"],["BLEND","Blender 4.3 · packed wood texture"],["FBX","Binary FBX with embedded texture"],["OBJ + MTL","Mesh, material definitions and JPG wood grain"],["GLB","Binary glTF 2.0"],["DAE","COLLADA 1.4.1"]]],["Drafting and images",[["DWG","AutoCAD 2000 · six orthographic views at 1:1 in inches"],["DXF","Six orthographic views at 1:1 in inches"],["PNG","Six orthographic views and one perspective, all transparent at 2160 × 2160 px"]]]],"previews":[["Model views","/preview/rectangular-slatted-eucalyptus-outdoor-dining-table-views.jpg"],["CAD drawings","/preview/rectangular-slatted-eucalyptus-outdoor-dining-table-cad.jpg"]],"note":"The model measures 2,350 × 900 × 740 mm, with 1,980 × 715 mm between the legs and 650 mm below the apron. The legs are fixed in the open position. The board profiles, 55 mm umbrella opening and hardware were estimated from reference photos."},
    "round-slatted-eucalyptus-outdoor-dining-table":{"intro":lead("Two banks of 19 slats meet a pair of center boards inside a segmented round rim.", "a 3D model of a round patio table for four with a slatted eucalyptus top and a crossed base.", " The 26″ clearance beneath the supports helps you check the fit of dining chairs."),"size":"42½″ diameter × 29⅛″ H · 41⅜″ foot span · 26″ clearance","download":"33.1 MB ZIP","reference":"https://www.ikea.com/us/en/p/bondholmen-table-outdoor-brown-50558190/","referenceType":"table","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 · 38 slats, four linked base frames and seven scenes"],["BLEND","Blender 4.3 · packed wood texture"],["FBX","Binary FBX with embedded texture"],["OBJ + MTL","Mesh, material definitions and JPG wood grain"],["GLB","Binary glTF 2.0"],["DAE","COLLADA 1.4.1"]]],["Drafting and images",[["DWG","AutoCAD 2000 · six orthographic views at 1:1 in inches"],["DXF","Six orthographic views at 1:1 in inches"],["PNG","Six orthographic views and one perspective, all transparent at 2160 × 2160 px"]]]],"previews":[["Model views","/preview/round-slatted-eucalyptus-outdoor-dining-table-views.jpg"],["CAD drawings","/preview/round-slatted-eucalyptus-outdoor-dining-table-cad.jpg"]],"note":"The model measures 1,080 mm across and 740 mm high. The feet span 1,050 mm, with 660 mm of clearance under the supports. The wood grain, individual board profiles and hardware were estimated from reference images."},
    "diamond-back-eucalyptus-outdoor-armchair":{"intro":lead("Four mitered slats form an open diamond between the curved back rails of this brown eucalyptus armchair.", "a 3D model of a brown eucalyptus patio chair with an open diamond back, shaped armrests and a slatted seat.", " The seat slopes gently toward a raised back edge. The model shows the chair without a cushion."),"size":"24¾″ W × 24⅜″ D × 32⅝″ H · 16½″ seat height","download":"26.0 MB ZIP","reference":"https://www.ikea.com/us/en/p/bondholmen-armchair-outdoor-brown-30558172/","referenceType":"armchair","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 · 43 editable parts and six scenes"],["BLEND","Blender 4.3 · packed wood texture"],["FBX","Binary FBX with embedded texture"],["OBJ + MTL","Mesh, material definitions and JPG wood grain"],["GLB","Binary glTF 2.0"],["DAE","COLLADA 1.4.1"]]],["Drafting and images",[["DWG","AutoCAD 2000 · six orthographic views at 1:1 in inches"],["DXF","Six orthographic views at 1:1 in inches"],["PNG","Six orthographic views and one perspective, all transparent at 2160 × 2160 px"]]]],"previews":[["Model views","/preview/diamond-back-eucalyptus-outdoor-armchair-views.jpg"],["CAD drawings","/preview/diamond-back-eucalyptus-outdoor-armchair-cad.jpg"]],"note":"The model measures 630 × 620 × 830 mm. The seat is 500 mm wide, 540 mm deep and 420 mm high. The wood grain, frame profiles and hardware are visual approximations based on the reference photographs."},
    "diamond-back-eucalyptus-outdoor-loveseat":{"intro":lead("Twin open diamonds frame the back of this brown eucalyptus loveseat, with wide arms and a slatted seat.", "a 3D model of a two-seat patio sofa with twin diamond cutouts, wide arms and a slatted seat.", " Frame only, without cushions. Digital download only."),"size":"54¾″ W × 31⅞″ D × 28¾″ H · 11¾″ seat height","download":"25.3 MB ZIP","reference":"https://www.ikea.com/us/en/p/bondholmen-loveseat-outdoor-brown-80558184/","referenceType":"loveseat","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 · editable components and six scenes"],["BLEND","Blender 4.3"],["FBX","3D interchange"],["OBJ + MTL","Mesh and material definitions"],["GLB","Binary glTF"],["DAE","COLLADA interchange"]]],["Drafting and images",[["DWG","AutoCAD 2000 · six orthographic views at 1:1 in inches"],["DXF","Six orthographic views at 1:1 in inches"],["PNG","Seven transparent views at 2160 × 2160 px"]]]],"previews":[["Model views","/preview/diamond-back-eucalyptus-outdoor-loveseat-views.jpg"],["CAD drawings","/preview/diamond-back-eucalyptus-outdoor-loveseat-cad.jpg"]],"note":"Independent visualization model based on the listed overall dimensions. The wood grain, joinery and hardware are visual approximations. Not for fabrication."},
    "spool-201-202-outdoor-set":{"intro":lead("The woven lounge chair pairs a cream frame with taupe webbing. The two-seat sofa has a charcoal frame and ivory cushions.", "a 3D furniture bundle pairing a cream lounge chair with taupe webbing and a charcoal two-seat sofa with ivory cushions.", " Get both digital models for $4.99 and save $0.99."),"download":"Two ZIPs · 40.6 MB chair and 37.4 MB sofa","groups":[["3D models",[["SKP","5 chair scenes and 8 sofa scenes"],["BLEND, FBX, OBJ + MTL, GLB","Separate models for each piece"]]],["Drawings and images",[["DXF","Two full-scale drawings in inches, seven views each"],["PNG","14 transparent views at 300 ppi"]]],["3D printing",[["STL + 3MF","Both pieces at full size in millimeters"]]]],"note":"Independent digital models. No physical furniture is included.","previews":[["Lounge chair details","/chairs?product=spool-201-outdoor-lounge-chair"],["Two-seat sofa details","/sofas?product=spool-202-outdoor-sofa"]]},
    "carver-round-nero-dining-table":{"intro":lead("Four marble-veined ceramic panels meet at the center.", "a 3D model of a table with four marble-veined ceramic panels that meet at the center.", " A solid charcoal edge follows the curve of the tabletop. Digital download only."),"size":"139.5 cm diameter × 73 cm high","download":"29.9 MB ZIP","reference":"https://casadesigngroup.com/products/carver-round-dining-table","referenceType":"table","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches"],["PNG","7 transparent views at 2048 × 2048 px"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Model views","/preview/carver-round-nero-dining-table-views.jpg"],["CAD drawing","/preview/carver-round-nero-dining-table-cad.jpg"]],"note":"Independent visualization model. Includes the dark ceramic version only.","referenceStore":"Casa Design Group"},
    "carver-round-teak-dining-table":{"intro":lead("Slatted teak runs in alternating directions around a central parasol opening.", "a 3D model of an outdoor table with alternating sections of slatted teak around a central parasol opening.", " A dark aluminum frame supports the four sections. Digital download only."),"size":"139.5 cm diameter × 73 cm high","download":"32.7 MB ZIP","reference":"https://casadesigngroup.com/products/carver-round-dining-table","referenceType":"table","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches"],["PNG","7 transparent views at 2048 × 2048 px"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Model views","/preview/carver-round-teak-dining-table-views.jpg"],["CAD drawing","/preview/carver-round-teak-dining-table-cad.jpg"]],"note":"Independent visualization model. Includes the natural teak version only.","referenceStore":"Casa Design Group"},
    "antique-bronze-patio-table":{"intro":lead("An openwork tabletop sits on four curved legs joined by a decorative stretcher.", "a 3D model of a round table with an openwork top and four curved legs joined by a decorative stretcher.", " The center opening accommodates a patio umbrella. Includes one table. Digital download only."),"size":"48.23″ diameter × 28.35″ H · 2.17″ center opening","download":"32.1 MB ZIP","reference":"https://www.wayfair.com/furniture/pdp/astoria-grand-5-piece-patio-dinning-set-483-metal-table-set-outdoor-cast-aluminum-dinning-set-all-weather-patio-furniture-for-garden-include-4-chairs-and-1-round-patio-table-with-216-umbrella-hole-w124941203.html?piid=782296794","referenceType":"dining set","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Front, top and bottom at 1:1 in inches, plus a perspective"],["PNG","4 transparent images at 2400 × 2400 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Model views","/preview/antique-bronze-patio-table-views.jpg"],["CAD drawing","/preview/antique-bronze-patio-table-cad.jpg"]],"note":"Also available in the Antique Bronze Patio Dining Set with four chairs and a table for $4.99."},
    "spool-201-outdoor-lounge-chair":{"intro":lead("Taupe bands cross around the back of this outdoor chair, leaving the cream steel loops exposed at the arms.", "a 3D model of a patio chair with woven taupe bands and exposed cream steel loops at the arms.", " A sand seat cushion and two overlapping pillows in sand and slate complete the model. Digital download only."),"size":"106 W × 94 D × 79 H cm · 38 cm seat height","download":"40.6 MB ZIP","reference":"https://casadesigngroup.com/products/spool-201-lounge-chair","referenceType":"chair","groups":[["3D models",[["SKP","Five saved SketchUp scenes"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches and an isometric view"],["PNG","7 transparent views at 2400 × 2400 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Get both pieces for $4.99","/?product=spool-201-202-outdoor-set"],["Model views","/preview/spool-201-outdoor-lounge-chair-revb-views.jpg"],["CAD drawing","/preview/spool-201-outdoor-lounge-chair-revb-cad.jpg"]],"note":"Independent visualization model. The weave and upholstery are approximated from photographs.","referenceStore":"Casa Design Group"},
    "spool-202-outdoor-sofa":{"intro":lead("Charcoal padded straps weave around the curved steel frame of this two-seat outdoor sofa.", "a 3D model of a garden sofa with padded charcoal straps woven around a curved steel frame.", " An ivory bench cushion and three loose pillows complete the model. Digital download only."),"sizeLabel":"Model size","size":"71.7″ W × 38.2″ D × 34.5″ H with pillows · 31.1″ to top of webbing · 30.2″ to top of steel frame · 15″ seat height","download":"37.4 MB ZIP","reference":"https://casadesigngroup.com/products/spool-202-sofa","referenceType":"sofa","groups":[["3D models",[["SKP","Eight saved SketchUp scenes"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches and an isometric view"],["PNG","7 transparent views at 300 ppi, up to 2214 pixels wide"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Get both pieces for $4.99","/?product=spool-201-202-outdoor-set"],["Model views","/preview/spool-202-outdoor-sofa-views.jpg"],["CAD drawing","/preview/spool-202-outdoor-sofa-cad.jpg"]],"note":"Independent visualization model. Strap profiles and upholstery are approximated from photos.","referenceStore":"Casa Design Group"},
    "flows-3-seater-outdoor-sofa":{"intro":lead("Two wide seat cushions rest on a dark teak and aluminum frame.", "a 3D model of a patio sofa with two wide seat cushions on a dark teak and aluminum frame.", " Eight loose pillows in sea glass and deep green contrast with the oatmeal weave. Digital download only."),"size":"101.8″ W × 36.6″ D × 28.7″ H · 15.2″ seat height","download":"36.5 MB ZIP","reference":"https://casadesigngroup.com/products/flows-3-seater-sofa","referenceType":"sofa","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL and four fabric textures"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches and an isometric view"],["PNG","7 transparent views at 300 ppi, up to 2250 pixels wide"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Model views","/preview/flows-3-seater-outdoor-sofa-views.jpg"],["CAD drawing","/preview/flows-3-seater-outdoor-sofa-cad.jpg"]],"note":"Independent visualization model. Fabric weaves and frame profiles are approximated from photos.","referenceStore":"Casa Design Group"},
  "acanthus-leaf-corbel":{"intro":lead("Layered acanthus leaves curl over the face of this primed white corbel, with a continuous scroll on each side.","a 3D model of a primed white bracket with layered acanthus leaves and a continuous scroll on each side."," Place the flat back against a wall and align the stepped cap with the underside of a mantel, shelf or cornice."),"size":"5¼″ W × 8⅜″ H × 3¼″ projection","download":"74.1 MB ZIP","reference":"https://www.architecturaldepot.com/COR05X03X08ED.html","referenceStore":"Architectural Depot","referenceType":"corbel","groups":[["3D models",[["SKP","SketchUp 2025 · seven editable groups"],["BLEND","Blender 4.3 · seven meshes"],["FBX","Binary FBX"],["OBJ","Includes MTL material file"],["GLB","Binary glTF 2.0"]]],["Drafting and images",[["DWG + DXF","Six full-scale views in inches with dimensions and separate layers"],["PNG","Seven transparent views at 300 ppi, up to 2,610 px tall"]]],["3D printing",[["STL + 3MF","Full-size watertight solid in millimeters, with the carving facing up"]]]],"previews":[["Model views","/preview/acanthus-leaf-corbel-views.jpg"],["CAD drawings","/preview/acanthus-leaf-corbel-cad.jpg"]],"note":"Carving depths and profiles are estimated from reference photographs. For visualization and scale models only."},
  "double-scroll-corbel":{"intro":lead("A tapered corbel with continuous scrolls, a rounded center rib and a stepped foot. Use it beneath a mantel, shelf or cornice in a scenic model or interior rendering. Digital download only."),"size":"4″ W × 7½″ H × 4″ projection","download":"25 MB ZIP","reference":"https://www.architecturaldepot.com/COR04X04X07DE.html","referenceStore":"Architectural Depot","referenceType":"corbel","groups":[["3D models",[["SKP","SketchUp 2025"],["BLEND","Blender 4.3"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL material file"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six full-scale views in inches with overall dimensions"],["PNG","Seven transparent views at 300 ppi, up to 2400 px tall"]]],["3D printing",[["STL + 3MF","Full-size watertight mesh in millimeters"]]]],"previews":[["Model views","/preview/double-scroll-corbel-views.jpg"],["CAD drawings","/preview/double-scroll-corbel-cad.jpg"]],"note":"Ornamental profiles are interpreted from photographs. Verify dimensions before fabrication."},
  "oval-scroll-cartouche":{"intro":lead("A raised oval framed by fluted scrolls and acanthus leaves.", "a 3D model of a decorative onlay with a raised oval framed by fluted scrolls and acanthus leaves.", " Place this flat-backed onlay above a door, on a wall panel or across a cabinet rail. Digital download only."),"size":"12⅝″ W × 5″ H × 1⅜″ projection","download":"79.5 MB ZIP","reference":"https://www.architecturaldepot.com/ONL13X05X01MA.html","referenceStore":"Architectural Depot","referenceType":"onlay","groups":[["3D models",[["SKP","SketchUp 2025"],["BLEND","Blender 4.3"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL material file"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six full-scale views in inches with overall dimensions"],["PNG","Seven transparent views at 300 ppi, up to 3296 px wide"]]],["3D printing",[["STL + 3MF","Full-size watertight mesh in millimeters"]]]],"previews":[["Model views","/preview/oval-scroll-cartouche-views.jpg"],["CAD drawings","/preview/oval-scroll-cartouche-cad.jpg"]],"note":"Ornamental profiles are interpreted from photographs. Verify dimensions before fabrication."},
  "carved-scroll-pilaster-capital":{"intro":lead("Paired scrolls frame a central rosette above layered acanthus leaves.", "a 3D model of a pilaster capital with paired scrolls framing a central rosette above layered acanthus leaves.", " Use this flat-backed capital to finish a pilaster, doorway or scenic wall. Digital download only."),"size":"17½″ W × 11⅞″ H × 5¼″ projection · Base 9⅝″ W × 2″ projection","download":"42 MB ZIP","reference":"https://www.architecturaldepot.com/CAP17X11X05AC.html","referenceStore":"Architectural Depot","referenceType":"capital","groups":[["3D models",[["SKP","SketchUp 2025"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL material file"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six full-scale views in inches with five dimensions"],["PNG","Seven transparent views at 300 ppi, up to 2432 × 1856 px"]]],["3D printing",[["STL + 3MF","Full-size watertight mesh in millimeters"]]]],"previews":[["Model views","/preview/carved-scroll-pilaster-capital-views.jpg"],["CAD drawings","/preview/carved-scroll-pilaster-capital-cad.jpg"]],"note":"Ornamental profiles are estimated from photographs. The print mesh is remeshed for a continuous surface. For visualization only."},
  "flat-cap-oak-newel-post":{"intro":lead("A red oak staircase post with a low rounded cap, stepped trim and a sliding base sleeve. Adjust the height in SketchUp by moving the upper post inside the sleeve. Digital download only."),"size":"6¼″ square base · 6.68″ widest trim · 55″ H","download":"33.8 MB ZIP","reference":"https://www.homedepot.com/p/EVERMARK-Stair-Parts-4091-55-in-x-6-1-4-in-Unfinished-Red-Oak-Box-Newel-Post-for-Stair-Remodel-4091R-055-HD00L/204791544","referenceStore":"The Home Depot","referenceType":"newel post","groups":[["3D models",[["SKP","SketchUp 2025"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL material file"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six full-scale views in inches with dimensions"],["PNG","Seven transparent views at 300 ppi, up to 6000 px tall"]]],["3D printing",[["STL + 3MF","Two watertight bodies in millimeters"]]]],"previews":[["Model views","/preview/flat-cap-oak-newel-post-views.jpg"],["CAD drawings","/preview/flat-cap-oak-newel-post-cad.jpg"]],"note":"Molding profiles and sleeve clearance are estimated. For visualization and scale models only."},
  "barley-twist-oak-newel-post":{"intro":lead("A red oak stair post with a carved barley twist shaft, beaded collars and a ball finial above a square rail block. Digital download only."),"size":"3¼″ square · 48″ H","download":"41.3 MB ZIP","reference":"https://www.jmpwood.com/products/napoleon-post-to-post-barly-twist","referenceStore":"JMP Wood","referenceType":"newel post","groups":[["3D models",[["SKP","SketchUp 2025"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL material file"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six full-scale views in inches with dimensions"],["PNG","Seven transparent views at 300 ppi, up to 6000 px tall"]]],["3D printing",[["STL + 3MF","One watertight solid in millimeters"]]]],"previews":[["Model views","/preview/barley-twist-oak-newel-post-views.jpg"],["CAD drawings","/preview/barley-twist-oak-newel-post-cad.jpg"]],"note":"Spiral and turned profiles are estimated. For visualization and scale models only."},
  "red-oak-box-newel-post":{"intro":lead("A square red oak stair post with a raised cap, two rounded beads and a wide base collar. Use it to anchor a staircase or landing in a scenic model or interior rendering. Digital download only."),"size":"5″ square base · 6.09″ square cap · 56″ H","download":"29.9 MB ZIP","reference":"https://www.homedepot.com/p/EVERMARK-Stair-Parts-4191-56-in-x-5-in-Unfinished-Red-Oak-Plain-Box-Newel-Post-4191R-056-HD00L/202088483","referenceStore":"The Home Depot","referenceType":"newel post","groups":[["3D models",[["SKP","SketchUp 2025"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL material file"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six full-scale views in inches with dimensions"],["PNG","Seven transparent views at 300 ppi, up to 6000 px tall"]]],["3D printing",[["STL + 3MF","Full-size watertight mesh in millimeters"]]]],"previews":[["Model views","/preview/red-oak-box-newel-post-views.jpg"],["CAD drawings","/preview/red-oak-box-newel-post-cad.jpg"]],"note":"Molding profiles are estimated from photographs. For visualization and scale models only."},
  "ball-top-newel-post":{"intro":lead("A turned poplar stair post with a ball finial, square rail block and tapered shaft. Use it at the foot of a staircase in a scenic model or interior rendering. Digital download only."),"size":"3″ W × 3″ D × 48″ H","download":"23.4 MB ZIP","reference":"https://www.homedepot.com/p/EVERMARK-Stair-Parts-4010-48-in-x-3-in-Unfinished-Poplar-Ball-Top-Starting-Newel-Post-for-Stair-Remodel-4010P-048-HDBNL/202088458","referenceStore":"The Home Depot","referenceType":"newel post","groups":[["3D models",[["SKP","SketchUp 2025"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL material file"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six full-scale views in inches with dimensions"],["PNG","Seven transparent views at 300 ppi, up to 6000 px tall"]]],["3D printing",[["STL + 3MF","Full-size watertight mesh in millimeters"]]]],"previews":[["Model views","/preview/ball-top-newel-post-views.jpg"],["CAD drawings","/preview/ball-top-newel-post-cad.jpg"]],"note":"Turned profiles are estimated from photographs. For visualization and scale models only."},
  "corinthian-leaf-capital":{"intro":lead("A flat-backed Corinthian capital with diagonal scrolls, a curved crown and two tiers of curled acanthus leaves. Use it to finish pilasters and scenic door surrounds. Digital download only."),"size":"25¼″ W × 24⅝″ H × 8¼″ projection · Base 19⅛″ W × 2¾″ projection","download":"91 MB ZIP","reference":"https://www.architecturaldepot.com/CAP25X25X08RC.html","referenceStore":"Architectural Depot","referenceType":"capital","groups":[["3D models",[["SKP","SketchUp 2025"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL material file"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six full-scale views in inches with dimensions"],["PNG","Seven transparent views at 300 ppi, up to 3010 × 3010 px"]]],["3D printing",[["STL + 3MF","Full-size watertight mesh in millimeters"]]]],"previews":[["Model views","/preview/corinthian-leaf-capital-views.jpg"],["CAD drawings","/preview/corinthian-leaf-capital-cad.jpg"]],"note":"Ornamental profiles are estimated from photographs. The print mesh is remeshed for a continuous surface. For visualization only."},
  "chestnut-chesterfield-armchair":{"intro":lead("A single box cushion sits between rolled arms with brass nailhead trim.", "a 3D model of a lounge chair with a single box cushion between rolled arms trimmed with brass nailheads.", " Deep button tufting wraps from the back onto the inside of each arm. Digital download only."),"size":"40″ W × 32″ D × 27″ H","download":"ZIP · 39.6 MB","reference":"https://www.wayfair.com/furniture/pdp/charlton-home-brisny-3-piece-faux-leather-living-room-set-w010765479.html?piid=1687098316","referenceType":"living room set","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches"],["PNG","Seven transparent views at 300 ppi per piece"]]],["3D printing",[["STL + 3MF","One joined model at full scale in millimeters"]]]],"previews":[["Model views","/preview/chestnut-chesterfield-armchair-views.jpg"],["CAD drawings","/preview/chestnut-chesterfield-armchair-cad.jpg"]],"note":"Upholstery contours and finish are estimated from the reference photos. Each piece includes its own full-scale printable model.","referenceStore":"Wayfair"},
  "chestnut-chesterfield-loveseat":{"intro":lead("Two separate seat cushions and turned feet give this compact loveseat the proportions of the matching sofa.", "a 3D model of a compact two-seat sofa with separate cushions and turned feet.", " Digital download only."),"size":"62″ W × 32″ D × 27″ H","download":"ZIP · 33.9 MB","reference":"https://www.wayfair.com/furniture/pdp/charlton-home-brisny-3-piece-faux-leather-living-room-set-w010765479.html?piid=1687098316","referenceType":"living room set","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches"],["PNG","Seven transparent views at 300 ppi per piece"]]],["3D printing",[["STL + 3MF","One joined model at full scale in millimeters"]]]],"previews":[["Model views","/preview/chestnut-chesterfield-loveseat-views.jpg"],["CAD drawings","/preview/chestnut-chesterfield-loveseat-cad.jpg"]],"note":"Upholstery contours and finish are estimated from the reference photos. Each piece includes its own full-scale printable model.","referenceStore":"Wayfair"},
  "textured-black-gooseneck-wall-sconce":{"intro":lead("A curved arm carries a flared black metal shade with a rolled rim.", "a 3D model of an outdoor light with a curved arm, a round wall plate and a flared metal shade.", " Snap the center of the plate to your wall. The SketchUp and Blender files include an optional A19 bulb, hidden by default. Digital download only."),"size":"8″ W × 10.25″ D × 8.25″ H","download":"9.9 MB ZIP","reference":"https://www.homedepot.com/p/Progress-Lighting-District-1-Light-Textured-Black-Hardwired-Outdoor-Wall-Lantern-Sconce-Farmhouse-Coastal-P5622-31/319660644","referenceType":"wall sconce","referenceStore":"Home Depot","groups":[["3D models",[["SKP","SketchUp 2017 with editable components and six scenes"],["BLEND","Blender 4.3 with a separate bulb object"],["FBX","Binary FBX with material assignments"],["OBJ + MTL","Mesh and matching material file. Import in meters with Y up."],["GLB","Binary glTF 2.0"],["DAE","COLLADA 1.4.1 in meters with Z up"]]],["Drafting and images",[["DWG","Six AutoCAD 2000 drawings at 1:1 in inches"],["DXF","Six matching views at 1:1 in inches"],["PNG","Eight transparent images at 200 ppi. Four elevations, top, bottom and two three-quarter views showing the light on and off."]]]],"previews":[["Model views","/preview/textured-black-gooseneck-wall-sconce-views.jpg"],["CAD drawings","/preview/textured-black-gooseneck-wall-sconce-cad.jpg"]],"note":"The round wall plate measures 5.125″ across. Overall dimensions follow the manufacturer’s specification for Home Depot item 319660644. The arm bend, shade profile and hardware details were estimated from photographs and the assembly drawing."},
  "matte-white-outdoor-lantern-wall-sconce":{"intro":lead("A matte white frame surrounds six curved panes of clear beveled glass.", "a 3D model of a six-sided outdoor wall light with a stepped roof, a turned finial and a curved arm.", " Snap the center of the backplate to your wall. The SketchUp and Blender files include an optional A19 bulb, hidden by default. The motion sensor is a visual detail only. Digital download only."),"size":"7″ W × 9″ D (estimated) × 17.3″ H","sizeLabel":"Model size","download":"10.4 MB ZIP","reference":"https://www.homedepot.com/p/Hampton-Bay-Alexandria-17-3-in-1-Light-Farmhouse-Matte-White-Motion-Sensing-Dusk-to-Dawn-Outdoor-Wall-Light-Lantern-Sconce-HBI-4192-WH/202051444","referenceType":"wall sconce","referenceStore":"Home Depot","groups":[["3D models",[["SKP","SketchUp 2017 with editable components and six scenes"],["BLEND","Blender 4.3 with a separate bulb object"],["FBX","Binary FBX with material assignments"],["OBJ + MTL","Mesh and matching material file. Import in meters with Y up."],["GLB","Binary glTF 2.0"],["DAE","COLLADA 1.4.1 in meters with Z up"]]],["Drafting and images",[["DWG","Six AutoCAD 2000 drawings at 1:1 in inches"],["DXF","Six matching views at 1:1 in inches"],["PNG","Eight transparent images at 200 ppi. Four elevations, top, bottom and two three-quarter views showing the light on and off."]]]],"previews":[["Model views","/preview/matte-white-outdoor-lantern-wall-sconce-views.jpg"],["CAD drawings","/preview/matte-white-outdoor-lantern-wall-sconce-cad.jpg"]],"note":"The white fixture listing gives a width of 7″, a height of 17.3″ and a backplate width of 4.2″. We estimated the 9″ projection from a side photo and the matching black fixture (Home Depot item 202051442). The trim and hardware follow the reference photos."},
  "black-bell-shade-wall-sconce":{"intro":lead("A slender brace supports the curved arm above a flared black shade with a rolled rim.", "a 3D model of an outdoor wall light with a round backplate, braced arm and bell-shaped shade.", " Snap the backplate center to your wall. The SketchUp and Blender files include an optional A19 bulb, hidden by default. Digital download only."),"size":"9″ W × 12″ D × 11″ H","sizeLabel":"Model size","download":"9.8 MB ZIP","reference":"https://www.homedepot.com/p/Hampton-Bay-Wetherby-11-in-Black-Outdoor-Hardwired-Wall-Sconce-with-No-Bulbs-Included-BALEXT-136/333291277","referenceType":"wall sconce","referenceStore":"Home Depot","groups":[["3D models",[["SKP","SketchUp 2017 with editable components and six scenes"],["BLEND","Blender 4.3 with a separate bulb object"],["FBX","Binary FBX with material assignments"],["OBJ + MTL","Mesh and matching material file. Import in meters with Y up."],["GLB","Binary glTF 2.0"],["DAE","COLLADA 1.4.1 in meters with Z up"]]],["Drafting and images",[["DWG","Six AutoCAD 2000 drawings at 1:1 in inches"],["DXF","Six matching views at 1:1 in inches"],["PNG","Eight transparent images at 200 ppi. Four elevations, top, bottom and two three-quarter views showing the light on and off."]]]],"previews":[["Model views","/preview/black-bell-shade-wall-sconce-views.jpg"],["CAD drawings","/preview/black-bell-shade-wall-sconce-cad.jpg"]],"note":"Overall dimensions follow Home Depot item 333291277. The backplate, shade profile, arm and hardware are estimated from the installation drawing."},
  "bronze-mission-outdoor-wall-sconce":{"intro":lead("A tapered bronze grille frames four pearl glass panels beneath a stepped roof.", "a 3D model of a porch lantern with a tapered iron grille, four pearl glass panels and a motion sensor above the roof.", " Snap the center of the backplate to your wall. The bottom is open, and the optional bulb is hidden by default in SketchUp and Blender. Digital download only."),"size":"5.75″ W × 6.87″ D × 10.625″ H","download":"6.5 MB ZIP","reference":"https://www.homedepot.com/p/Home-Decorators-Collection-Port-Oxford-1-Light-Oil-Rubbed-Chestnut-Bronze-Outdoor-Sconce-Wall-Light-Hardwired-with-Motion-Sensing-and-Dusk-to-Dawn-TOBALO-004/338835424","referenceType":"wall sconce","referenceStore":"Home Depot","groups":[["3D models",[["SKP","SketchUp 2017 with editable components and five scenes"],["BLEND","Blender 4.3 with a separate bulb object"],["FBX","Binary FBX with material assignments"],["OBJ + MTL","Mesh and matching material file. Import in meters with Y up."],["GLB","Binary glTF 2.0"],["DAE","COLLADA 1.4.1 in meters with Z up"]]],["Drafting and images",[["DWG","Six AutoCAD 2000 drawings at 1:1 in inches"],["DXF","Six matching views at 1:1 in inches"],["PNG","Eight transparent images at 200 ppi. Four elevations, top, bottom and two three-quarter views showing the light on and off."]]]],"previews":[["Model views","/preview/bronze-mission-outdoor-wall-sconce-views.jpg"],["CAD drawings","/preview/bronze-mission-outdoor-wall-sconce-cad.jpg"]],"note":"The wall plate measures 4.375″ W × 6.25″ H. Overall dimensions follow Home Depot item 338835424. Grille spacing, trim and sensor details are estimates from the photos and assembly drawing. The sensor is a visual detail only."},
  "fluted-off-white-ceramic-pendant-lamp":{"intro":lead("Forty flutes run down the off-white stoneware shade and taper into a smooth rim.", "a 3D model of a hanging light with a fluted stoneware shade, a white textile cord and brass-tone fittings.", " The insertion point is at the center of the ceiling canopy. The E26 socket is empty. Digital download only."),"size":"Ø 240 mm × 1,600 mm drop (9.45″ × 62.99″)","download":"15.2 MB ZIP","reference":"https://www.ikea.com/us/en/p/skivtofs-pendant-lamp-off-white-ceramic-90596784/","referenceType":"pendant lamp","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 with ten editable parts and six scenes"],["BLEND","Blender 4.3 with packed cord texture"],["FBX","Binary FBX with embedded texture"],["OBJ + MTL","Mesh, materials and JPG texture. Import in meters with Y up."],["GLB","Binary glTF 2.0 with embedded texture"],["DAE","COLLADA 1.4.1 with a separate JPG texture"]]],["Drafting and images",[["DWG","AutoCAD 2000 with six full views and three details at 1:1 in inches"],["DXF","Six full views and three details at 1:1 in inches"],["PNG","Nine transparent views at 300 ppi, including four elevations, top, bottom, perspective and two shade details"]]]],"previews":[["Model views","/preview/fluted-off-white-ceramic-pendant-lamp-views.jpg"],["CAD drawings","/preview/fluted-off-white-ceramic-pendant-lamp-cad.jpg"]],"note":"The model follows the 240 mm diameter and 1,600 mm overall height for article 905.967.84. The US listing rounds these to 9″ and 63″. The shade profile and hardware dimensions are estimates based on photographs and assembly drawings."},
  "stockholm-2025-pendant-lamp":{"intro":lead("A two-tier pendant lamp with 54 clear glass tubes hanging from brass-plated hooks. Choose a 50 cm or 80 cm drop. Digital download only."),"sizeLabel":"Model sizes","size":"Ø 540 mm × 500 or 800 mm drop","download":"ZIP · 39.8 MB","reference":"https://www.ikea.com/us/en/p/stockholm-2025-pendant-lamp-glass-brass-plated-20585958/","referenceType":"STOCKHOLM 2025 pendant lamp","referenceStore":"IKEA","groups":[["3D models",[["SKP","One SketchUp 2017 model with nine scenes. Switch between both drops or hide each tier of glass separately."],["BLEND","One Blender 4.3 file for each drop."],["FBX","One file per drop for import into Cinema 4D."],["OBJ","One model and MTL file per drop. Import in millimeters with Z up."],["GLB","Binary glTF model for each drop."]]],["Drafting and images",[["DXF","Six views per drop at 1:1 in inches, with a separate layer for the glass."],["PNG","Seven transparent views per drop at 2160 × 2160 px, 300 ppi."]]],["3D printing",[["STL + 3MF","Two fixed display models in millimeters. Supports required. The meshes have been checked digitally only."]]]],"previews":[["Model views","/preview/stockholm-2025-pendant-lamp-views.jpg"],["CAD drawings","/preview/stockholm-2025-pendant-lamp-cad.jpg"]],"note":"The origin is at the center of the ceiling mount. The drop runs from the ceiling to the bottom of the 24 inner tubes. The 30 outer tubes are shorter. The E26 socket is empty. Tube sizes and fittings are estimates from IKEA photographs and assembly drawings. Glass transparency can vary by renderer."},
  "lauters-floor-lamp":{"intro":lead("An ash tripod floor lamp with a white drum shade and a braided cord wrapped around a wooden spool. Choose the 119 cm or 151 cm height. Digital download only."),"sizeLabel":"Model sizes","size":"546.93 mm W × 494.84 mm D × 1190 or 1510 mm H","download":"ZIP · 36.2 MB","reference":"https://www.ikea.com/us/en/p/lauters-floor-lamp-ash-white-00405048/","referenceType":"LAUTERS floor lamp","referenceStore":"IKEA","groups":[["3D models",[["SKP","One SketchUp 2017 file with scenes and tags for both heights. The floor cord and plug are hidden by default."],["BLEND","Blender 4.3 file for each height with the floor cord and plug in a hidden collection."],["FBX","One file per height for import into Cinema 4D."],["OBJ","One model and MTL file per height. Import in millimeters with Z up."],["GLB","Binary glTF model for each height."]]],["Drafting and images",[["DXF","Six views per height at 1:1 in inches."],["PNG","Seven transparent views per height at 2160 × 2160 px, 300 ppi."]]],["3D printing",[["STL + 3MF","Two fixed display models in millimeters. Supports required. The meshes have been checked digitally only."]]]],"previews":[["Model views","/preview/lauters-floor-lamp-views.jpg"],["CAD drawings","/preview/lauters-floor-lamp-cad.jpg"]],"note":"The tripod feet fit within a 620 mm circle. The shade measures 370 mm across. Fittings are estimated from IKEA photos and drawings. Both heights share textures for the ash, braided cord and shade. Dimensions, drawings, PNG views and print models exclude the floor cord and plug."},
  "forsa-work-lamp":{"intro":lead("A nickel-plated desk lamp with a domed shade and two spring-balanced arms. Choose the 14″ pose for a wider reach or the 19.15″ pose for a taller profile. Digital download only."),"sizeLabel":"Model sizes","size":"18.85″ W × 6″ D × 14″ H or 15.97″ W × 6″ D × 19.15″ H","download":"ZIP · 24.9 MB","reference":"https://www.ikea.com/us/en/p/forsa-work-lamp-nickel-plated-60146764/","referenceType":"FORSÅ work lamp","referenceStore":"IKEA","groups":[["3D models",[["SKP","Two SketchUp 2017 models with a separate power cord tag"],["BLEND","Blender 4.3 with editable materials"],["FBX","For import into Cinema 4D"],["OBJ","Includes MTL files. Import in millimeters with Z up."],["GLB","Binary glTF with embedded materials"]]],["Drafting and images",[["DXF","Six views per pose at 1:1 in inches"],["PNG","14 transparent views at 2160 × 2160 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Two fixed display models in millimeters. Supports required. Check thin spring and shade details before scaling."]]]],"previews":[["Model views","/preview/forsa-work-lamp-views.jpg"],["CAD drawings","/preview/forsa-work-lamp-cad.jpg"]],"note":"Both poses have a 6″ base, a 5″ shade and an empty socket. Arm lengths and fittings are estimated from IKEA photos and drawings. Dimensions, 2D views and print files exclude the external power cord."},
  "gullsudare-pendant-shade":{"intro":lead("A round paper lantern with fine horizontal ribs and a slim steel frame. The white rice paper texture follows the ribs and seams inside and out. Digital download only."),"sizeLabel":"Model size","size":"Ø 27.56″ × 26.17″ H (700 × 664.6 mm) including the clip","download":"ZIP · 78.3 MB","reference":"https://www.ikea.com/us/en/p/gullsudare-pendant-lamp-shade-white-handmade-80583616/","referenceType":"GULLSUDARE pendant shade","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2025 with cutaway and interior scenes"],["BLEND","Blender 4.3 with packed texture"],["FBX","For import into Cinema 4D"],["OBJ","Includes MTL and paper texture"],["GLB","Binary glTF with embedded texture"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches and millimeters"],["PNG","Seven transparent views at 2160 × 2160 px, 300 ppi"]]],["3D printing",[["STL + 3MF","One full-scale solid in millimeters. Check the 0.32 mm paper walls before scaling or printing."]]]],"previews":[["Model views","/preview/gullsudare-pendant-shade-views.jpg"],["CAD drawings","/preview/gullsudare-pendant-shade-cad.jpg"]],"note":"The diameter follows IKEA’s 70 cm specification. Height, seams, rib spacing and frame details are estimated from the reference images. Cord, socket and bulb are excluded."},
  "gray-beige-round-arm-sofa":{"intro":lead("A continuous bench seat sits between rounded arms edged with piping.", "a 3D model of a gray-beige sofa with a continuous bench seat and rounded, piped arms.", " A single back cushion leans against the upholstered frame. Slim black legs attach to the outside of each arm. Digital download only."),"size":"73⅝″ W × 31⅛″ D × 30⅜″ H","download":"43.3 MB ZIP","reference":"https://www.ikea.com/us/en/p/saltmyran-sofa-oereryd-gray-beige-50618518/","referenceType":"sofa","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 · editable components and six scenes"],["BLEND","Blender"],["FBX","3D interchange"],["OBJ + MTL","Mesh, materials and fabric texture"],["GLB","Binary glTF"],["DAE","COLLADA interchange"]]],["Drafting and images",[["DWG","Six orthographic views at 1:1 in inches"],["DXF","Six orthographic views at 1:1 in inches"],["PNG","Six transparent orthographic views at 300 ppi, one three-quarter view and a fabric texture"]]]],"previews":[["Model views","/preview/gray-beige-round-arm-sofa-views.jpg"],["CAD drawings","/preview/gray-beige-round-arm-sofa-cad.jpg"]],"note":"The seat measures 62¼″ wide by 20½″ deep and sits 16⅞″ above the floor. The upholstery and hardware are visual approximations based on the reference photos."},
  "low-arm-sectional-with-chaise":{"intro":lead("A four-seat sectional with low arms, rounded cushions and raised piping in a light brown-beige weave. The chaise is on the right when you face the sofa. Digital download only."),"size":"125¼″ W × 64⅛″ D × 32⅝″ H","download":"ZIP · 30.5 MB","reference":"https://www.ikea.com/us/en/p/kivik-sectional-4-seat-with-chaise-somneryd-light-brown-beige-s79641599/","referenceType":"KIVIK sectional","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches"],["PNG","Seven transparent views at 300 ppi"]]],["3D printing",[["STL + 3MF","One joined model at full scale in millimeters"]]]],"previews":[["Model views","/preview/low-arm-sectional-with-chaise-views.jpg"],["CAD drawings","/preview/low-arm-sectional-with-chaise-cad.jpg"]],"note":"Sofa depth 37⅜″. Seat height 17¾″. The cushion profiles and fabric are estimated from the reference photos.","referenceStore":"IKEA"},
  "blue-velvet-chaise":{"intro":lead("Diamond tufting follows the curve of the seat and back.", "a 3D model of a curved lounge chair with diamond tufting along the seat and back.", " Rolled velvet edges meet nickel nailheads along both sides, and a removable bolster rests at the base of the back. Digital download only."),"sizeLabel":"Model size","size":"64.43″ L × 24.5″ W × 33.54″ H","download":"ZIP · 71.3 MB","reference":"https://www.wayfair.com/furniture/pdp/lark-manor-ameerat-tufted-armless-chaise-lounge-w009988096.html?piid=69807887","referenceType":"chaise lounge","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches"],["PNG","Seven transparent views at 300 ppi"]]],["3D printing",[["STL + 3MF","One joined model at full scale in millimeters"]]]],"previews":[["Model views","/preview/blue-velvet-chaise-views.jpg"],["CAD drawings","/preview/blue-velvet-chaise-cad.jpg"]],"note":"Upholstery contours and finish are estimated from the reference photos. The print files include the bolster as part of the joined model.","referenceStore":"Wayfair"},
  "chestnut-chesterfield-sofa":{"intro":lead("Three box cushions sit below a continuous diamond-tufted back with rolled arms, brass nailheads and turned feet.", "a 3D model of a three-seat sofa with box cushions, a diamond-tufted back, rolled arms, brass nailheads and turned feet.", " Digital download only."),"size":"84½″ W × 32″ D × 27″ H","download":"ZIP · 31.7 MB","reference":"https://www.wayfair.com/furniture/pdp/charlton-home-brisny-3-piece-faux-leather-living-room-set-w010765479.html?piid=1687098316","referenceType":"living room set","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches"],["PNG","Seven transparent views at 300 ppi per piece"]]],["3D printing",[["STL + 3MF","One joined model at full scale in millimeters"]]]],"previews":[["Model views","/preview/chestnut-chesterfield-sofa-views.jpg"],["CAD drawings","/preview/chestnut-chesterfield-sofa-cad.jpg"]],"note":"Upholstery contours and finish are estimated from the reference photos. Each piece includes its own full-scale printable model.","referenceStore":"Wayfair"},
  "chestnut-chesterfield-set":{"intro":lead("The matching armchair, two-seat loveseat and three-seat sofa in one purchase.", "a bundle of matching 3D models for an armchair, a two-seat loveseat and a three-seat sofa.", " Includes the same three ZIP files sold individually. Digital download only."),"size":"40″ armchair, 62″ loveseat and 84½″ sofa × 32″ D × 27″ H","download":"3 ZIPs · 105.2 MB","reference":"https://www.wayfair.com/furniture/pdp/charlton-home-brisny-3-piece-faux-leather-living-room-set-w010765479.html?piid=1687098316","referenceType":"living room set","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches"],["PNG","Seven transparent views at 300 ppi per piece"]]],["3D printing",[["STL + 3MF","One joined model at full scale in millimeters"]]]],"previews":[["Model views","/preview/chestnut-chesterfield-set-views.jpg"],["CAD drawings","/preview/chestnut-chesterfield-set-cad.jpg"]],"note":"Upholstery contours and finish are estimated from the reference photos. Each piece includes its own full-scale printable model.","referenceStore":"Wayfair"},
  "cherry-slat-bookcase":{"intro":lead("A low, open-back bookcase with three vertical slats at each end, a fixed lower deck and an adjustable shelf. Digital download only."),"size":"31″ W × 14″ D × 24″ H","download":"44.7 MB ZIP","reference":"https://www.wayfair.com/furniture/pdp/charlton-home-kingsland-31-w-2-shelf-bookcase-w000812862.html?piid=1584435146","referenceType":"bookcase","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches"],["PNG","Six transparent views at 300 ppi. The bottom view is available in DXF only."]]],["3D printing",[["STL + 3MF","One joined model at full scale in millimeters"]]]],"previews":[["Model views","/preview/cherry-slat-bookcase-views.jpg"],["CAD drawings","/preview/cherry-slat-bookcase-cad.jpg"]],"note":"Finish, hardware and individual board dimensions are estimated from the product photos.","referenceStore":"Wayfair"},
  "staggered-grid-bookcase":{"intro":lead("Eight brown wood-grain shelves step around an open center in a black steel frame.", "a 3D model of a black steel shelving unit with eight brown wood-grain shelves stepped around an open center.", " A wire grid backs the upper shelf. Digital download only."),"size":"55.1″ W × 11.8″ D × 69.7″ H","download":"28.5 MB ZIP","reference":"https://www.wayfair.com/furniture/pdp/trent-austin-design-abrielle-55-w-geometric-bookcase-w110471784.html?piid=1957978133","referenceType":"bookcase","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches"],["PNG","Seven transparent views at 300 ppi, up to 2184 × 2856 px"]]],["3D printing",[["STL + 3MF","One joined model at full scale in millimeters"]]]],"previews":[["Model views","/preview/staggered-grid-bookcase-views.jpg"],["CAD drawings","/preview/staggered-grid-bookcase-cad.jpg"]],"note":"Wood grain, hardware and frame sections are approximate. Wall restraints and props are excluded.","referenceStore":"Wayfair"},
  "eight-bay-walnut-bookcase":{"intro":lead("Eight cubbies sit on five tapered legs.", "a 3D model of a bookcase with eight cubbies on five tapered legs.", " The two wider center bays fit long rows of books, with three smaller openings above and below. Digital download only."),"size":"55.1″ W × 9.4″ D × 42.5″ H","download":"22.6 MB ZIP","reference":"https://www.wayfair.com/furniture/pdp/george-oliver-jaen-solid-and-manufactured-wood-cube-bookcase-w100562724.html?piid=1214353234%2C1214603047","referenceType":"bookcase","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six dimensioned and projected views in inches at 1:1"],["PNG","Seven transparent views at 300 ppi, up to 2325 × 2025 px"]]],["3D printing",[["STL + 3MF","One joined model at full scale in millimeters"]]]],"previews":[["Model views","/preview/eight-bay-walnut-bookcase-views.jpg"],["CAD drawings","/preview/eight-bay-walnut-bookcase-cad.jpg"]],"note":"Wood grain, leg angles and panel thicknesses are approximate. Hardware and decor are excluded.","referenceStore":"Wayfair"},
  "geometric-half-moon-bookcase-set":{"intro":lead("Two mirrored bookcases form a circle around the center shelves.", "a pair of mirrored 3D bookcase models that form a circle around the center shelves.", " Place them together or separate them to frame a doorway or fireplace. Each unit has nine wood-grain shelves in a black metal frame. Digital download only."),"size":"78.4″ W × 11.8″ D × 70.9″ H together · 39.2″ W per unit","download":"37.9 MB ZIP","reference":"https://www.amazon.com/dp/B0GDFJB1BB","referenceType":"bookcase","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Full scale in inches, six views of the pair and two individual front elevations"],["PNG","Nine transparent views at 300 ppi, up to 2580 × 2520 px"]]],["3D printing",[["STL + 3MF","Separate left and right units at full scale in millimeters"]]]],"previews":[["Model views","/preview/geometric-half-moon-bookcase-set-views.jpg"],["CAD drawings","/preview/geometric-half-moon-bookcase-set-cad.jpg"]],"note":"Wood grain, hardware and unmarked dimensions are approximate. Wall restraints and decor are excluded.","referenceStore":"Amazon"},
  "sunmory-tree-bookcase":{"intro":lead("Six angled shelves alternate left and right like branches along a central spine.", "a 3D model of a narrow bookcase with six angled shelves alternating along a central spine.", " An adjustable shelf divides the open base into two cubbies. The narrow bookcase has a rustic brown wood-grain finish. Digital download only."),"size":"14.57″ W × 7.87″ D × 47.4″ H","download":"17.9 MB ZIP","reference":"https://www.amazon.com/dp/B0C88XTSMM","referenceType":"bookcase","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Full-scale drawing in inches with six orthographic views and one isometric view"],["PNG","Seven transparent views at 2400 × 2400 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Model views","/preview/tree-bookcase-views.jpg"],["CAD drawings","/preview/tree-bookcase-cad.jpg"]],"note":"Wood grain, panel thicknesses and hardware are approximations.","referenceStore":"Amazon"},
    "wave-front-walnut-credenza-71":{"intro":lead("Two sculpted waves cross the walnut doors and center drawers. The relief catches light as you change the viewing angle.", "a 3D model of a walnut sideboard with two carved doors, two center drawers and a pair of adjustable shelves.", " Use the Interior scene in SketchUp to see the shelves and cable slots."),"size":"70⅞″ W × 18″ D × 30″ H","download":"50.0 MB ZIP","reference":"https://www.crateandbarrel.com/apex-71-walnut-credenza/s353220","referenceType":"credenza","referenceStore":"Crate & Barrel","groups":[["3D models",[["SKP","SketchUp 2017 master with six saved views"],["BLEND","Blender 4.3 scene with door pivots and a packed walnut texture"],["FBX","Binary FBX with embedded texture"],["OBJ + MTL","Mesh, materials and a JPG walnut texture"],["GLB","Binary glTF 2.0 with embedded texture"],["DAE","COLLADA model with linked texture"]]],["Drafting and images",[["DWG","Seven full-scale drawings in inches with a separate layer for the carved waves"],["DXF","Seven matching 1:1 drawings in inches"],["PNG","Seven transparent orthographic views including the interior"]]],["Documentation",[["TXT","Scale, import and licence guide"]]]],"previews":[["Model views","/preview/wave-front-walnut-credenza-71-views.jpg"],["CAD drawings","/preview/wave-front-walnut-credenza-71-cad.jpg"]],"note":"The overall dimensions follow the published reference. The wave profile, hardware and interior details are based on photographs. For visualization and drafting only. No physical furniture is included."},
    "double-sided-walnut-bookcase-68":{"intro":lead("Four open shelves let light through above two low cabinets.", "a 3D model of a freestanding walnut bookcase with cabinet doors on both sides.", " Use it between seating areas or against a wall. The SketchUp Interior scene hides the doors."),"size":"68″ W × 18″ D × 86″ H","download":"46.1 MB ZIP","reference":"https://www.crateandbarrel.com/steppe-68-walnut-storage-bookcase-room-divider/s424936","referenceType":"bookcase","referenceStore":"Crate & Barrel","groups":[["3D models",[["SKP","SketchUp 2017 master with six saved views"],["BLEND","Blender 4.3 scene with door pivots and a packed walnut texture"],["FBX","Binary FBX with embedded texture"],["OBJ + MTL","Mesh, materials and a JPG walnut texture"],["GLB","Binary glTF 2.0 with embedded texture"],["DAE","COLLADA model with linked texture"]]],["Drafting and images",[["DWG","Seven full-scale drawings in inches"],["DXF","Seven matching 1:1 drawings in inches"],["PNG","Seven transparent orthographic views including the interior"]]],["Documentation",[["TXT","Scale, import and licence guide"]]]],"previews":[["Model views","/preview/double-sided-walnut-bookcase-68-views.jpg"],["CAD drawings","/preview/double-sided-walnut-bookcase-68-cad.jpg"]],"note":"The overall dimensions follow the published reference. The brackets, hardware and interior details are based on photographs. For visualization and drafting only. No physical furniture is included."},
    "black-steel-and-pine-bookcase":{"intro":lead("The open back keeps the wall visible behind books and props.","a four-tier shelving model with three stained pine surfaces and a steel mesh base."," In SketchUp, hide the DDS - Mesh tag for a simpler elevation. Use the saved detail views to inspect the curved brackets and diamond mesh."),"size":"39⅜″ W × 14⅛″ D × 53½″ H","download":"31.1 MB ZIP","reference":"https://www.ikea.com/us/en/p/fjaellbo-shelf-unit-black-70339291/","referenceType":"shelf unit","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 master with nine saved views and six tags"],["BLEND","Blender 4.3 scene with packed pine textures"],["FBX","Binary FBX with embedded textures"],["OBJ + MTL","Mesh and materials with two linked JPG textures"],["GLB","Binary glTF 2.0 with embedded textures"],["DAE","COLLADA 1.4.1 with linked textures"]]],["Drafting and images",[["DWG","Six full-scale views in millimeters"],["DXF","Six matching views at 1:1 in millimeters"],["PNG","Six transparent orthographic views at 2 pixels per millimeter"]]],["3D printing",[["STL","Single fused, watertight mesh in millimeters"],["3MF","Assembly of 170 closed parts in millimeters"]]],["Documentation",[["TXT","Scale, import settings, source and licence guide"]]]],"previews":[["Model views","/preview/black-steel-and-pine-bookcase-views.jpg"],["CAD drawings","/preview/black-steel-and-pine-bookcase-cad.jpg"]],"note":"The model measures 1000 × 360 × 1360 mm (W × D × H). Shelf spacing, steel sections, mesh and hardware are estimates based on product photos and assembly drawings. For design visualization and drafting only."},
    "cream-chaise-sectional-and-ottoman":{"intro":lead("The chaise sits on the left as you face the sofa. Move the ottoman separately in SketchUp to check aisle clearance.","a cream sectional sofa with a left chaise, angled side cushions and a matching ottoman."),"size":"101.6″ W × 66.5″ D × 31.1″ H","download":"46.6 MB ZIP","reference":"https://www.castlery.com/us/products/owen-ii-chaise-sectional-couch-with-ottoman","referenceType":"chaise sectional and ottoman","referenceStore":"Castlery","groups":[["3D models",[["SKP","SketchUp 2017 with four saved views and a movable ottoman"],["BLEND","Blender 4.3"],["FBX","Binary FBX"],["OBJ + MTL","Mesh and material library"],["GLB","Binary glTF"],["DAE","COLLADA"]]],["Drafting and images",[["DWG","Six full-scale views in millimeters"],["DXF","Six matching views at 1:1 in millimeters"],["PNG","Six transparent orthographic views"]]],["3D printing",[["STL","Assembly in millimeters"],["3MF","Assembly in millimeters"]]],["Documentation",[["TXT","Import notes, source and licence"]]]],"previews":[["Model views","/preview/cream-chaise-sectional-and-ottoman-views.jpg"],["CAD drawings","/preview/cream-chaise-sectional-and-ottoman-cad.jpg"]],"note":"Ottoman 35.4″ W × 29.5″ D × 18.1″ H. The drawing shows both pieces together at a depth of 75.5″. Upholstery contours are approximate. The print files omit fine arm piping."},
    "honey-acacia-media-console":{"intro":lead("Check the 2 m footprint against a wall or use the front elevation to set the height of a screen.","a honey-toned TV stand with tapered legs, two doors, two drawers and a pair of open shelves."," Two round cable openings are visible from the rear."),"size":"78.7″ W × 17.7″ D × 23.6″ H","download":"36.3 MB ZIP","reference":"https://www.castlery.com/us/products/seb-tv-stand-long?length=2_0m","referenceType":"TV stand","referenceStore":"Castlery","groups":[["3D models",[["SKP","SketchUp 2017 master with 22 editable solid groups"],["BLEND","Blender 4.3 with packed materials"],["FBX","Binary FBX with embedded texture"],["OBJ + MTL","Mesh, material library and linked JPG"],["GLB","Binary glTF with embedded texture"],["DAE","COLLADA with linked texture"]]],["Drafting and images",[["DWG","Six full-scale views in millimeters"],["DXF","Six matching views at 1:1 in millimeters"],["PNG","Six transparent orthographic views at 2 pixels per millimeter"]]],["3D printing",[["STL","Assembly in millimeters"],["3MF","Assembly in millimeters"]]],["Documentation",[["TXT","Import notes, source and licence"]]]],"previews":[["Model views","/preview/honey-acacia-media-console-views.jpg"],["CAD drawings","/preview/honey-acacia-media-console-cad.jpg"]],"note":"2000 × 450 × 600 mm. Doors and drawers are shown closed. Grain, interior dimensions and fittings are estimated from product photographs. Check thin parts at your print scale. For visualization and drafting only."},
    "black-steel-and-pine-media-console":{"intro":lead("Open one mesh door to show a receiver or game console while keeping the other two bays closed.","a low TV cabinet with a stained pine top, a full-width pine shelf and a black steel frame."," The back is open for cables. In SketchUp, choose the Interior scene to hide the doors, or rotate each door at its hinge in SketchUp and Blender."),"size":"59″ W × 14⅛″ D × 21¼″ H","download":"46.2 MB ZIP","reference":"https://www.ikea.com/us/en/p/fjaellbo-tv-unit-black-60566439/","referenceType":"TV unit","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 master with 11 saved views and nine tags"],["BLEND","Blender 4.3 with three door pivots and packed textures"],["FBX","Binary FBX with embedded textures"],["OBJ + MTL","Mesh and materials with two linked JPG textures"],["GLB","Binary glTF 2.0 with embedded textures"],["DAE","COLLADA 1.4.1 with linked textures"]]],["Drafting and images",[["DWG","Six full-scale views in millimeters"],["DXF","Six matching views at 1:1 in millimeters"],["PNG","Six transparent orthographic views at 2 pixels per millimeter"]]],["3D printing",[["STL","19 watertight shells in millimeters"],["3MF","Assembly of 302 closed parts in millimeters"]]],["Documentation",[["TXT","Scale, import settings, source and licence guide"]]]],"previews":[["Model views","/preview/black-steel-and-pine-media-console-views.jpg"],["CAD drawings","/preview/black-steel-and-pine-media-console-cad.jpg"]],"note":"Overall size 1500 × 360 × 540 mm (W × D × H). The pine shelf surface is 334 mm above the floor in the model. Shelf placement, mesh spacing and fittings are estimated from the photos and assembly guide. Check thin steel details at your chosen print scale. For visualization and drafting only."},
    "black-steel-and-pine-tv-console-with-shelving":{"intro":lead("Place the two pieces side by side and the middle shelf lines up with the console top.","a two-piece media storage set with five steel mesh doors, stained pine shelves and open backs for cables."," The two units move independently in SketchUp and Blender. Rotate each door at its hinge, or use the Interior scene in SketchUp to see the shelves."),"size":"98⅜″ W × 14⅛″ D × 37⅜″ H","download":"67.1 MB ZIP","reference":"https://www.ikea.com/us/en/p/fjaellbo-tv-storage-combination-black-s99572868/","referenceType":"TV storage combination","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 master with 13 saved views and two independently movable units"],["BLEND","Blender 4.3 with five door pivots and packed textures"],["FBX","Binary FBX with embedded textures"],["OBJ + MTL","Mesh and materials with two linked JPG textures"],["GLB","Binary glTF 2.0 with embedded textures"],["DAE","COLLADA 1.4.1 with linked textures"]]],["Drafting and images",[["DWG","Six full-scale views in millimeters"],["DXF","Six matching views at 1:1 in millimeters"],["PNG","Six transparent orthographic views at 2 pixels per millimeter"]]],["3D printing",[["STL","40 watertight shells in millimeters"],["3MF","Assembly of 535 closed parts in millimeters"]]],["Documentation",[["TXT","Scale, import settings, source and licence guide"]]]],"previews":[["Model views","/preview/black-steel-and-pine-tv-console-with-shelving-views.jpg"],["CAD drawings","/preview/black-steel-and-pine-tv-console-with-shelving-cad.jpg"]],"note":"Both pieces are included. Overall size 2500 × 360 × 950 mm (W × D × H). The shelving unit is 1000 mm wide, and the 1500 mm console stands 540 mm high. Interior spacing, mesh and hardware are estimates based on the photos and assembly guides. Check thin details at your print scale."},
    "narrow-black-steel-and-pine-bookcase":{"intro":lead("At just 20⅛ inches wide, this open bookcase fits into a narrow alcove without hiding the wall behind it.","a four-tier shelving model with three black steel mesh shelves and a stained pine top."," In SketchUp, turn off the DDS - Mesh tag for a cleaner elevation. The corner plates, hardware and feet are on separate tags."),"size":"20⅛″ W × 14⅛″ D × 53½″ H","download":"26.5 MB ZIP","reference":"https://www.ikea.com/us/en/p/fjaellbo-shelf-unit-black-70342199/","referenceType":"shelf unit","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 master with nine saved views and six tags"],["BLEND","Blender 4.3 scene with packed pine textures"],["FBX","Binary FBX with embedded textures"],["OBJ + MTL","Mesh and materials with two linked JPG textures"],["GLB","Binary glTF 2.0 with embedded textures"],["DAE","COLLADA 1.4.1 with linked textures"]]],["Drafting and images",[["DWG","Six full-scale views in millimeters"],["DXF","Six matching views at 1:1 in millimeters"],["PNG","Six transparent orthographic views at 2 pixels per millimeter"]]],["3D printing",[["STL","Single fused, watertight mesh in millimeters"],["3MF","Assembly of 132 closed parts in millimeters"]]],["Documentation",[["TXT","Scale, import settings, source and licence guide"]]]],"previews":[["Model views","/preview/narrow-black-steel-and-pine-bookcase-views.jpg"],["CAD drawings","/preview/narrow-black-steel-and-pine-bookcase-cad.jpg"]],"note":"The model measures 510 × 360 × 1360 mm (W × D × H). The width follows IKEA’s written specifications. Its drawing shows 500 mm. Shelf spacing, steel sections, mesh and hardware are estimates based on product photos and assembly drawings. For design visualization and drafting only."},
    "cement-track-arm-loveseat-62":{"intro":lead("Two loose seat cushions fit between slim arms on this 62″ loveseat.", "a 3D model of a 62″ loveseat with two seat cushions and straight upholstered arms.", " The compact frame keeps the same 41″ depth as the larger sofas."),"size":"62″ W × 41″ D × 37″ H","download":"41.6 MB ZIP","reference":"https://www.crateandbarrel.com/lounge-62-loveseat/s294290?oc=1,398","referenceType":"loveseat","referenceStore":"Crate & Barrel","groups":[["3D models",[["SKP","SketchUp 2017 with nine scenes and a separate tag for the arm piping"],["BLEND","Blender 4.3 scene with packed textures, camera and studio lights"],["FBX","Model with embedded upholstery texture"],["OBJ + MTL","Mesh and material definitions with a matching JPG fabric texture"],["GLB","Self-contained glTF 2.0 model"]]],["Drafting and images",[["DWG","Six views at 1:1 in inches, individually and together in one drawing"],["DXF","Matching full-scale drawings with separate outline and detail layers"],["PNG","Seven transparent views including front, rear, both sides, top, bottom and perspective"]]],["Documentation",[["TXT","Dimensions, import instructions and source link"]]]],"previews":[["Model views","/preview/cement-track-arm-loveseat-62-views.jpg"],["CAD drawings","/preview/cement-track-arm-loveseat-62-cad.jpg"]],"note":"The arms are 25″ high. Raised piping follows each outer arm edge. The seams across the arm fronts and around the seats are recessed. Hide the detail layers in CAD for a simpler outline."},
    "cement-track-arm-apartment-sofa-73":{"intro":lead("This apartment sofa pairs a 73″ frame with two wide seats and low track arms.", "a 3D model of a 73″ apartment sofa with two loose seat cushions.", " It adds 11″ of width to the loveseat while keeping the same depth and arm height."),"size":"73″ W × 41″ D × 37″ H","download":"42.8 MB ZIP","reference":"https://www.crateandbarrel.com/lounge-73-apartment-sofa/s520237?oc=1,398","referenceType":"sofa","referenceStore":"Crate & Barrel","groups":[["3D models",[["SKP","SketchUp 2017 with nine scenes and a separate tag for the arm piping"],["BLEND","Blender 4.3 scene with packed textures, camera and studio lights"],["FBX","Model with embedded upholstery texture"],["OBJ + MTL","Mesh and material definitions with a matching JPG fabric texture"],["GLB","Self-contained glTF 2.0 model"]]],["Drafting and images",[["DWG","Six views at 1:1 in inches, individually and together in one drawing"],["DXF","Matching full-scale drawings with separate outline and detail layers"],["PNG","Seven transparent views including front, rear, both sides, top, bottom and perspective"]]],["Documentation",[["TXT","Dimensions, import instructions and source link"]]]],"previews":[["Model views","/preview/cement-track-arm-apartment-sofa-73-views.jpg"],["CAD drawings","/preview/cement-track-arm-apartment-sofa-73-cad.jpg"]],"note":"The arms are 25″ high. Raised piping follows each outer arm edge. The seams across the arm fronts and around the seats are recessed. Hide the detail layers in CAD for a simpler outline."},
    "cement-track-arm-sofa-83":{"intro":lead("Two broad seat cushions meet at the center of this 83″ sofa.", "a 3D model of an 83″ sofa with low track arms and two broad seat cushions.", " A pair of loose back cushions sits above the upholstered base."),"size":"83″ W × 41″ D × 37″ H","download":"43.8 MB ZIP","reference":"https://www.crateandbarrel.com/lounge-83-sofa/s322103","referenceType":"sofa","referenceStore":"Crate & Barrel","groups":[["3D models",[["SKP","SketchUp 2017 with nine scenes and a separate tag for the arm piping"],["BLEND","Blender 4.3 scene with packed textures, camera and studio lights"],["FBX","Model with embedded upholstery texture"],["OBJ + MTL","Mesh and material definitions with a matching JPG fabric texture"],["GLB","Self-contained glTF 2.0 model"]]],["Drafting and images",[["DWG","Six views at 1:1 in inches, individually and together in one drawing"],["DXF","Matching full-scale drawings with separate outline and detail layers"],["PNG","Seven transparent views including front, rear, both sides, top, bottom and perspective"]]],["Documentation",[["TXT","Dimensions, import instructions and source link"]]]],"previews":[["Model views","/preview/cement-track-arm-sofa-83-views.jpg"],["CAD drawings","/preview/cement-track-arm-sofa-83-cad.jpg"]],"note":"The arms are 25″ high. Raised piping follows each outer arm edge. The seams across the arm fronts and around the seats are recessed. Hide the detail layers in CAD for a simpler outline."},
    "cement-track-arm-sofa-93":{"intro":lead("The 93″ sofa has two wide seats, a low upholstered base and straight arms.", "a 3D model of a 93″ sofa with two wide seat cushions and straight arms.", " The backs rise 12″ above the arms, and short espresso feet lift the base off the floor."),"size":"93″ W × 41″ D × 37″ H","download":"44.9 MB ZIP","reference":"https://www.crateandbarrel.com/lounge-93-sofa/s322117","referenceType":"sofa","referenceStore":"Crate & Barrel","groups":[["3D models",[["SKP","SketchUp 2017 with nine scenes and a separate tag for the arm piping"],["BLEND","Blender 4.3 scene with packed textures, camera and studio lights"],["FBX","Model with embedded upholstery texture"],["OBJ + MTL","Mesh and material definitions with a matching JPG fabric texture"],["GLB","Self-contained glTF 2.0 model"]]],["Drafting and images",[["DWG","Six views at 1:1 in inches, individually and together in one drawing"],["DXF","Matching full-scale drawings with separate outline and detail layers"],["PNG","Seven transparent views including front, rear, both sides, top, bottom and perspective"]]],["Documentation",[["TXT","Dimensions, import instructions and source link"]]]],"previews":[["Model views","/preview/cement-track-arm-sofa-93-views.jpg"],["CAD drawings","/preview/cement-track-arm-sofa-93-cad.jpg"]],"note":"The arms are 25″ high. Raised piping follows each outer arm edge. The seams across the arm fronts and around the seats are recessed. Hide the detail layers in CAD for a simpler outline."},
    "cement-track-arm-grande-sofa-105":{"intro":lead("The 105″ sofa has three seat cushions and three matching back cushions.", "a 3D model of a 105″ sofa with three separate seats and matching back cushions.", " The extra cushion changes the spacing of the seams across the front elevation."),"size":"105″ W × 41″ D × 37″ H","download":"52.3 MB ZIP","reference":"https://www.crateandbarrel.com/lounge-105-grande-sofa/s519752?oc=1,398","referenceType":"sofa","referenceStore":"Crate & Barrel","groups":[["3D models",[["SKP","SketchUp 2017 with nine scenes and a separate tag for the arm piping"],["BLEND","Blender 4.3 scene with packed textures, camera and studio lights"],["FBX","Model with embedded upholstery texture"],["OBJ + MTL","Mesh and material definitions with a matching JPG fabric texture"],["GLB","Self-contained glTF 2.0 model"]]],["Drafting and images",[["DWG","Six views at 1:1 in inches, individually and together in one drawing"],["DXF","Matching full-scale drawings with separate outline and detail layers"],["PNG","Seven transparent views including front, rear, both sides, top, bottom and perspective"]]],["Documentation",[["TXT","Dimensions, import instructions and source link"]]]],"previews":[["Model views","/preview/cement-track-arm-grande-sofa-105-views.jpg"],["CAD drawings","/preview/cement-track-arm-grande-sofa-105-cad.jpg"]],"note":"The arms are 25″ high. Raised piping follows each outer arm edge. The seams across the arm fronts and around the seats are recessed. Hide the detail layers in CAD for a simpler outline."},
    "cement-track-arm-sofa-bundle":{"intro":lead("Compare the 62″ loveseat, 73″ apartment sofa, 83″ and 93″ sofas and 105″ grande sofa in one room layout.", "a bundle of five digital models spanning the 62″ loveseat, 73″ apartment sofa, 83″ and 93″ sofas and 105″ grande sofa.", " All five are 41″ deep and 37″ high. Save $4.96 compared with buying the five sizes separately for $14.95."),"download":"5 ZIPs · 225.4 MB total","groups":[["3D models in each pack",[["SKP","SketchUp 2017 with nine scenes and a separate tag for the arm piping"],["BLEND","Blender 4.3 scene with packed textures, camera and studio lights"],["FBX","Model with embedded upholstery texture"],["OBJ + MTL","Mesh and material definitions with a matching JPG fabric texture"],["GLB","Self-contained glTF 2.0 model"]]],["Drafting and images in each pack",[["DWG","Six views at 1:1 in inches, individually and together in one drawing"],["DXF","Matching full-scale drawings with separate outline and detail layers"],["PNG","Seven transparent views including front, rear, both sides, top, bottom and perspective"]]],["Documentation in each pack",[["TXT","Dimensions, import instructions and source link"]]]],"previews":[["Compare all five sizes","/preview/cement-track-arm-sofa-bundle-views.jpg"],["62″ Loveseat","/products/cement-track-arm-loveseat-62"],["73″ Apartment Sofa","/products/cement-track-arm-apartment-sofa-73"],["83″ Sofa","/products/cement-track-arm-sofa-83"],["93″ Sofa","/products/cement-track-arm-sofa-93"],["105″ Grande Sofa","/products/cement-track-arm-grande-sofa-105"]],"note":"You receive five separate ZIP files, one for each width. Each contains the same files as the corresponding individual pack. Digital downloads only."},
    "stepped-arch-pine-console-72":{"intro":lead("Five stepped arches run down both faces of the console.", "a 3D model of a natural pine console table with a waterfall profile.", " Use the 16-inch depth to check clearance behind a sofa or along an entry wall."),"size":"72″ W × 16″ D × 30″ H","download":"10.6 MB ZIP","reference":"https://www.crateandbarrel.com/valo-natural-pine-solid-wood-72-console-table/s247975","referenceType":"console table","referenceStore":"Crate & Barrel","groups":[["3D models",[["SKP","SketchUp 2017 master with five saved views"],["BLEND","Blender 4.3 scene with a packed pine texture"],["FBX","Binary FBX with embedded texture"],["OBJ + MTL","Mesh, materials and a JPG pine texture"],["GLB","Binary glTF 2.0 with embedded texture"],["DAE","COLLADA model with linked texture"]]],["Drafting and images",[["DWG","Six full-scale drawings in inches"],["DXF","Six matching 1:1 drawings in inches"],["PNG","Six transparent orthographic views"]]],["Documentation",[["TXT","Scale, import and licence guide"]]]],"previews":[["Model views","/preview/stepped-arch-pine-console-72-views.jpg"],["CAD drawings","/preview/stepped-arch-pine-console-72-cad.jpg"]],"note":"The overall dimensions follow the published reference. The curve radii, recess depths and levelers are based on photographs. For visualization and drafting only. No physical furniture is included."},
    "white-stained-pine-bedside-table":{"intro":lead("Four tapered legs frame a low shelf beneath a single drawer.", "a 3D model of a white-stained pine nightstand with a drawer and an open shelf.", " Move the drawer in SketchUp to reveal the natural pine sides and striped liner."),"size":"18⅛″ W × 13¾″ D × 27½″ H · 460 × 350 × 700 mm","download":"16.0 MB ZIP","reference":"https://www.ikea.com/us/en/p/hemnes-nightstand-white-stain-20200456/","referenceType":"nightstand","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 master with eight saved scenes"],["BLEND","Blender 4.3 scene with packed textures"],["FBX","Binary FBX with embedded textures"],["OBJ + MTL","Mesh and materials with linked textures"],["GLB","Binary glTF 2.0 with embedded textures"],["DAE","COLLADA 1.4.1 with linked textures"],["STL","Full-size assembled mesh in millimeters"]]],["Drafting and images",[["DWG","Six views at 1:1 in millimeters"],["DXF","Six matching views at 1:1 in millimeters"],["PNG","Six transparent orthographic views at 3 pixels per millimeter"]]],["Documentation",[["TXT","Scale, import, source and licence guide"]]]],"previews":[["Model views","/preview/white-stained-pine-bedside-table-views.jpg"],["CAD drawings","/preview/white-stained-pine-bedside-table-cad.jpg"]],"note":"Overall dimensions match the published reference. Hardware, board thicknesses and grain are estimated from the photos and assembly drawings. For visualization and drafting only. No physical furniture is included."},
    "white-oval-mirror-dressing-table":{"intro":lead("An oval mirror sits between two small drawers above a glass top.", "a 3D model of a white vanity with curved legs, a glass top and a framed oval mirror.", " Move the three drawers separately in SketchUp or Blender to show the striped liners and the dividers inside the wide drawer."),"size":"39⅜″ W × 19⅝″ D × 62⅝″ H · 1000 × 500 × 1590 mm","download":"9.2 MB ZIP","reference":"https://www.ikea.com/us/en/p/hemnes-dressing-table-with-mirror-white-30374413/","referenceType":"dressing table with mirror","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 master with nine saved scenes"],["BLEND","Blender 4.3 scene with packed textures"],["FBX","Binary FBX with embedded textures"],["OBJ + MTL","Mesh and material library with linked textures"],["GLB","Binary glTF 2.0 with embedded textures"],["DAE","COLLADA 1.4.1 with linked textures"],["STL","Full-size assembled mesh in millimeters"]]],["Drafting and images",[["DWG","Six views at 1:1 in millimeters"],["DXF","Six matching views at 1:1 in millimeters"],["PNG","Six transparent orthographic views at 1.5 pixels per millimeter"]]],["Documentation",[["TXT","Scale, import instructions, source and licence"]]]],"previews":[["Model views","/preview/white-oval-mirror-dressing-table-views.jpg"],["CAD drawings","/preview/white-oval-mirror-dressing-table-cad.jpg"]],"note":"The model uses the nominal catalog height of 1590 mm. The tabletop is 744 mm high with 627 mm of knee clearance. The curved profiles and hardware are estimated from photos and assembly drawings. Digital download only."},
    "curved-panel-oak-console-82":{"intro":lead("Four curved panels form two open triangles beneath the top.", "a 3D model of a brown oak console table with dark brass joinery.", " Use the 18-inch depth to check clearance behind a sofa or along an entry wall."),"size":"82″ W × 18″ D × 30″ H","download":"15.9 MB ZIP","reference":"https://www.crateandbarrel.com/jale-brown-french-oak-82-console-table/s626705","referenceType":"console table","referenceStore":"Crate & Barrel","groups":[["3D models",[["SKP","SketchUp 2017 master with five saved views"],["BLEND","Blender 4.3 scene with a packed oak texture"],["FBX","Binary FBX with embedded texture"],["OBJ + MTL","Mesh, materials and a JPG oak texture"],["GLB","Binary glTF 2.0 with embedded texture"],["DAE","COLLADA model with linked texture"]]],["Drafting and images",[["DWG","Six full-scale drawings in inches"],["DXF","Six matching 1:1 drawings in inches"],["PNG","Six transparent orthographic views"]]],["Documentation",[["TXT","Scale, import and licence guide"]]]],"previews":[["Model views","/preview/curved-panel-oak-console-82-views.jpg"],["CAD drawings","/preview/curved-panel-oak-console-82-cad.jpg"]],"note":"The overall dimensions follow the published reference. The curves, foot spacing, connecting pins and levelers are estimates based on the photographs and description. For visualization and drafting only. No physical furniture is included."},
    "carved-mango-wood-media-console-82":{"intro":lead("The honeycomb carving continues across five doors and both ends. A slim gunmetal base supports the cabinet.", "a 3D model of a five-door cabinet with carved honeycomb relief on the front and both ends.", " Hide the doors in SketchUp to see the three fixed shelves and rear cable openings."),"size":"82″ W × 18¼″ D × 27½″ H","download":"44.4 MB ZIP","reference":"https://www.crateandbarrel.com/raffael-82-brown-carved-wood-storage-media-console/s336299","referenceType":"media console","referenceStore":"Crate & Barrel","groups":[["3D models",[["SKP","SketchUp 2017 master with editable doors and six saved views"],["BLEND","Blender 4.3 scene with packed wood texture"],["FBX","Binary FBX with embedded texture"],["OBJ + MTL","Mesh, materials and a JPG wood texture"],["GLB","Binary glTF 2.0 with embedded texture"],["DAE","COLLADA model with linked texture"]]],["Drafting and images",[["DWG","Seven full-scale drawings in inches with separate carving layers"],["DXF","Seven matching 1:1 drawings in inches"],["PNG","Seven transparent orthographic views including the interior"]]],["Documentation",[["TXT","Scale, import and licence guide"]]]],"previews":[["Model views","/preview/carved-mango-wood-media-console-82-views.jpg"],["CAD drawings","/preview/carved-mango-wood-media-console-82-cad.jpg"]],"note":"The overall dimensions follow the published reference. Carving depth, hardware and interior details are based on photographs. For visualization and drafting only. No physical furniture is included."},
    "ash-tapered-dining-table-200cm":{"intro":lead("The 200 cm ash veneer top seats six to eight. Four tapered birch legs splay toward the rounded corners.", "a 3D model of a six- to eight-seat table with a beveled ash veneer top and four splayed birch legs.", " The underside clears the floor by 700 mm."),"size":"78¾″ L × 30¾″ D × 29⅛″ H · 200 × 78 × 74 cm","download":"21.1 MB ZIP","reference":"https://www.ikea.com/us/en/p/lisabo-table-ash-veneer-10563773/","referenceType":"table","referenceStore":"IKEA","groups":[["3D models",[["SKP","SketchUp 2017 with editable components and six saved views"],["BLEND","Blender 4.3 with packed textures"],["FBX","Binary FBX with embedded textures"],["OBJ + MTL","Mesh and materials with three JPG wood textures"],["GLB","Binary glTF 2.0 with embedded textures"],["DAE","COLLADA 1.4.1 with linked textures"]]],["Drafting and images",[["DWG","Six full-scale views in millimeters, separate and combined"],["DXF","Six matching 1:1 views in millimeters, separate and combined"],["PNG","Six orthographic views and one perspective, all transparent at 2160 × 2160 px"]]],["Documentation",[["TXT","Readme and import guide"]]]],"previews":[["Model views","/preview/ash-tapered-dining-table-200cm-views.jpg"],["CAD drawings","/preview/ash-tapered-dining-table-200cm-cad.jpg"]],"note":"Overall dimensions follow the published reference. Leg profiles, bevels and fittings are visual estimates. Independent visualization model for design use. Chairs and physical furniture are excluded."},
    "ash-tapered-dining-table":{"intro":"Ash Tapered Dining Table is a 3D model of a rectangular ash-veneer dining table with rounded corners, chamfered edges and four splayed solid birch legs. Digital download only. Native SKP and DWG are not included.","size":"55⅛″ W × 30¾″ D × 29⅛″ H","download":"15.1 MB ZIP","reference":"https://www.ikea.com/us/en/p/lisabo-table-ash-veneer-70294339/","referenceType":"table","referenceStore":"IKEA","groups":[["3D models",[["BLEND","Editable Blender model with grain materials"],["FBX","3D interchange with embedded textures"],["OBJ + MTL","Mesh and material definitions with PNG textures"],["GLB","Binary glTF with embedded textures"],["DAE","COLLADA interchange for SketchUp with PNG textures"],["RB","SketchUp Ruby generator for grouped geometry; not a tested native SKP"]]],["Drafting and images",[["DXF","Five full-scale orthographic views in inches, individually and combined"],["PNG","Six transparent 1600 × 1600 px views, plus grain textures"]]],["Documentation",[["TXT","Readme and import instructions"]]]],"previews":[["Model views","/preview/ash-tapered-dining-table-views.jpg"],["CAD drawings","/preview/ash-tapered-dining-table-cad.jpg"]],"note":"Native .skp and .dwg files are not included. BLEND, FBX, GLB and OBJ were reopened in Blender; DAE and Ruby have not been tested in desktop SketchUp. DXF was audited for errors. Overall dimensions follow retailer specifications; individual leg geometry and bevels are visual estimates. Not for fabrication."},
    "round-pedestal-dining-table-black":{"intro":lead("A slim black circular tabletop rests on a sculpted flared pedestal.", "a 3D model of a round black dining table with a flared central pedestal.", " Digital download only."),"size":"40½″ diameter × 29½″ H","download":"15.5 MB ZIP","reference":"https://www.ikea.com/us/en/p/docksta-table-black-black-s99418848/","referenceType":"table","referenceStore":"IKEA","groups":[["3D models",[["SKP","Native SketchUp 2017+ · editable groups and scenes"],["BLEND","Blender"],["FBX","3D interchange"],["OBJ + MTL","Mesh and material definitions"],["GLB","Binary glTF"],["DAE","COLLADA interchange"]]],["Drafting and images",[["DWG","Native AutoCAD 2000 · six orthographic views at 1:1 inches"],["DXF","Six orthographic views at 1:1 inches"],["PNG","Seven transparent views at 2160 × 2160 px, 300 ppi"]]]],"previews":[["Model views","/preview/round-pedestal-dining-table-black-views.jpg"],["CAD drawings","/preview/round-pedestal-dining-table-black-cad.jpg"]],"note":"Independent visualization model. Overall dimensions follow the retailer specifications; the pedestal profile and finishes are visual approximations. Native SKP and DWG were checked using OpenSKP and LibreDWG, not the desktop applications. Not for fabrication."},
    "antinomia-dining-table":{"intro":lead("A round travertine top slots into a dark walnut block above two curved supports.", "a 3D model of a dining table with a round travertine top set into a dark walnut block above two curved supports.", " Includes three table sizes. Digital download only."),"size":"Ø 160, 180 and 210 cm · 75 cm high","download":"95.2 MB ZIP","reference":"https://casadesigngroup.com/products/emmemobili-antinomia-dining-table-italian-luxury-furniture","referenceType":"table","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Three full-scale drawings in inches, each with six orthographic views and an isometric view"],["PNG","21 transparent views at 2400 × 2400 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Model views","/preview/antinomia-dining-table-views.jpg"],["CAD drawings","/preview/antinomia-dining-table-cad.jpg"]],"note":"The wood block projects 6 cm beyond the top. Overall widths are 166, 186 and 216 cm. Independent visualization with recreated finishes and estimated joint details.","referenceStore":"Casa Design Group"},
    "lyncohome-walnut-lift-top-coffee-table":{"intro":lead("Use the closed table in a seating plan or show the raised work surface, twin lift arms and three storage compartments.", "a 3D model of a coffee table shown closed and with its top raised to reveal twin lift arms and three storage compartments.", " Both positions come in one digital download."),"size":"43.3″ W × 18.9″ D × 17″ H closed · 25.7″ D × 22.5″ H open","download":"86.0 MB ZIP","reference":"https://www.amazon.com/dp/B0FPQ864QH","referenceType":"table","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Two full-scale drawings in inches, each with six orthographic views and an isometric view"],["PNG","14 transparent views at 2400 × 2400 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Closed views","/preview/lyncohome-walnut-lift-top-coffee-table-closed-views.jpg"],["Open views","/preview/lyncohome-walnut-lift-top-coffee-table-open-views.jpg"],["Closed CAD","/preview/lyncohome-walnut-lift-top-coffee-table-closed-cad.jpg"],["Open CAD","/preview/lyncohome-walnut-lift-top-coffee-table-open-cad.jpg"]],"note":"Independent visualization. Lift hardware, horizontal travel and walnut grain are estimated from the product photos.","referenceStore":"Amazon"},
    "corvus-oval-dining-table":{"intro":lead("A slim oval porcelain top rests on four angled iroko legs joined by crossed rails.", "a 3D model of an outdoor table with a slim porcelain top and four angled iroko legs joined by crossed rails.", " Both sizes are included for outdoor dining plans, renderings and drafting. Digital download only."),"size":"200 × 120 cm and 240 × 137 cm · 75 cm high","download":"86.0 MB ZIP","reference":"https://casadesigngroup.com/products/corvus-oval-dining-table","referenceType":"table","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Two full-scale drawings in inches, each with six orthographic views and an isometric view"],["PNG","14 transparent views at 2400 × 2400 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Model views","/preview/corvus-oval-dining-table-views.jpg"],["CAD drawings","/preview/corvus-oval-dining-table-cad.jpg"]],"note":"Independent visualization. Frame details and finishes are estimated from photographs.","referenceStore":"Casa Design Group"},
    "antique-bronze-patio-chair":{"intro":lead("A lattice seat, arched back and scroll arms frame this cast-aluminum patio chair in antique bronze.", "a 3D model of a cast-aluminum armchair with a lattice seat, arched back and scroll arms.", " Includes one chair. Digital download only."),"size":"20.4″ W × 19.6″ D × 32″ H","download":"19.0 MB ZIP","reference":"https://www.wayfair.com/furniture/pdp/astoria-grand-5-piece-patio-dinning-set-483-metal-table-set-outdoor-cast-aluminum-dinning-set-all-weather-patio-furniture-for-garden-include-4-chairs-and-1-round-patio-table-with-216-umbrella-hole-w124941203.html?piid=782296794","referenceType":"dining set","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Front, right, rear, left, top and bottom at 1:1 in inches, plus a perspective"],["PNG","7 transparent images at 2400 × 2400 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Model views","/preview/antique-bronze-patio-chair-views.jpg"],["CAD drawing","/preview/antique-bronze-patio-chair-cad.jpg"]],"note":"Also available in the Antique Bronze Patio Dining Set with four chairs and a table for $4.99."},
    "antique-bronze-patio-dining-set":{"intro":lead("A round cast-aluminum table and four matching armchairs in antique bronze.", "a five-piece 3D model of a round cast-aluminum table and four matching armchairs.", " Place the full set or move each piece independently. Digital download only."),"size":"82.1″ W × 82.1″ D × 32″ H as arranged · Table Ø 48.23″ × 28.35″ H","download":"79.9 MB ZIP","reference":"https://www.wayfair.com/furniture/pdp/astoria-grand-5-piece-patio-dinning-set-483-metal-table-set-outdoor-cast-aluminum-dinning-set-all-weather-patio-furniture-for-garden-include-4-chairs-and-1-round-patio-table-with-216-umbrella-hole-w124941203.html?piid=782296794","referenceType":"dining set","groups":[["3D models",[["SKP","SketchUp master"],["BLEND","Blender model"],["FBX","Exchange model"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","14 orthographic views at 1:1 in inches and 3 reference perspectives"],["PNG","17 transparent images at 2400 × 2400 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Chair, table and full set in each format"]]]],"previews":[["Model views","/preview/antique-bronze-patio-dining-set-views.jpg"],["CAD drawing","/preview/antique-bronze-patio-dining-set-cad.jpg"]],"note":"The table is shown from the front, top and bottom. All four elevations are identical. Allow extra space to pull out the chairs."},
    'caramel-tufted-mid-century-armchair':{
      intro:lead("Caramel faux leather wraps the tufted seat and gently reclined back.", "a 3D model of a faux leather chair with a tufted seat and a gently reclined back.", " The walnut-stained frame has tapered legs, slim armrests and a curved rail under the seat. Digital download only."),
      size:'24″ W × 27″ D × 29.1″ H · 16.4″ seat height',download:'39.3 MB ZIP',
      reference:'https://www.wayfair.com/furniture/pdp/17-stories-havva-2165-wide-tufted-artificial-leather-mid-century-modern-armchair-w004506059.html?piid=1174366874%2C1325374794',referenceType:'chair',
      groups:[['3D models',models],['Drafting and images',[['DXF','Front, right, rear and plan views at 1:1 in inches'],['PNG','Five transparent views, 2400 × 2400 px each']]],['3D printing',prints],['Documentation',[['TXT','Setup, import and scaling notes']]]],
      previews:[['Four model views','/preview/caramel-tufted-mid-century-armchair-views.jpg'],['CAD drawing','/preview/caramel-tufted-mid-century-armchair-cad.jpg']],
      note:'For a 1:24 miniature, scale the chair uniformly to 25.4 mm wide. Check supports under the seat and armrests in your slicer. No physical test print was made.'
    },
    'black-quilted-executive-chair':{
      intro:lead("A diamond-quilted back, contrast stitching and padded flip-up arms distinguish this black faux leather office chair.", "a 3D model of a black faux leather office chair with a diamond-quilted back, contrast stitching and padded flip-up arms.", " The model shows both arms down and the seat at its lowest setting. Digital download only."),
      size:'29″ W × 29″ D × 45″ H · 18″ seat height',download:'36.7 MB ZIP',
      reference:'https://www.wayfair.com/furniture/pdp/inbox-zero-loriece-ergonomic-executive-chair-with-flip-up-armrests-w110110152.html?piid=268220829',referenceType:'chair',
      groups:[['3D models',models],['Drafting and images',[['DXF','Front, right, rear and plan views at 1:1 in inches'],['PNG','Five transparent views, 2400 × 2400 px each']]],['3D printing',prints],['Documentation',[['TXT','Setup, import and scaling notes']]]],
      previews:[['Four model views','/preview/black-quilted-executive-chair-views.jpg'],['CAD drawing','/preview/black-quilted-executive-chair-cad.jpg']],
      note:'For a 1:24 miniature, set the height to 47.625 mm and scale uniformly. The print files retain the raised quilting and omit fine thread strands. Check supports in your slicer. No physical test print was made.'
    },
    'dark-mahogany-bentwood-chair':{
      intro:lead("A classic dark mahogany bentwood chair with a double-loop back, recessed round seat and continuous curved under-seat support.", "a 3D model of a dining chair with a double-loop back, a recessed round seat and a continuous curved support under the seat."),
      size:'16.5″ W × 20″ D × 35″ H',download:'31.7 MB ZIP',
      groups:[['3D models',models],['Drafting and images',[['DXF','Four orthographic views at 1:1 scale in inches'],['PNG','Five transparent views at 300 DPI']]],['3D printing',prints],['Supporting files',[['PNG','Mahogany woodgrain texture'],['TXT','Setup and import notes']]]],
      previews:[['Rear view','/preview/dark-mahogany-bentwood-chair-rear.jpg'],['CAD drawing preview','/preview/dark-mahogany-bentwood-chair-cad.png']],
      note:'Scale uniformly for miniature printing and check supports and joints in your slicer. Physical test print not performed.'
    },
    'stone-gray-cloud-sectional-with-ottoman':{
      intro:lead("Six deep seats, low pillow arms and stone gray chenille give this L-shaped sofa its soft profile.", "a 3D model of an L-shaped chenille sofa with six deep seats, low pillow arms and a movable ottoman.", " Rearrange the modules or move the ottoman to fit your scene. Digital download only."),
      reference:'https://www.wayfair.com/furniture/pdp/latitude-run-oversized-sectional-couchesl-shape-cloud-sofa-with-ottomandeep-seat-couch-for-living-room-apartment-w122887054.html?piid=303596149',
      sizeLabel:'Model size',size:'132″ W × 103.2″ D × 42″ H · 21″ seat height',download:'55.3 MB ZIP',
      groups:[['3D models',models],['Drafting and images',[['DXF','Front, right, rear and plan views at 1:1 in inches'],['PNG','Nine transparent views at 300 dpi. Eight are 2400 px wide, plus an 1800 px view of the ottoman alone.']]],['3D printing',prints],['Documentation',[['TXT','Setup, import and scale guides']]]],
      previews:[['Four model views','/preview/stone-gray-cloud-sectional-views.jpg'],['CAD drawing','/preview/stone-gray-cloud-sectional-cad.jpg']],
      note:'Depth includes the left return. The return depth and ottoman measurements were estimated from the reference. For a 1:24 miniature, scale all seven parts together to 139.7 mm overall width. Check supports in your slicer. No physical test print has been made.'
    },
    'cognac-tufted-mid-century-sofa':{
      intro:lead("Two broad seat cushions, a four-button tufted back and a pair of cylindrical bolsters give this cognac leather sofa its low, tailored profile.", "a 3D model of a low-profile leather sofa with two broad seat cushions, a four-button tufted back and two cylindrical bolsters.", " Tapered walnut legs support the frame."),
      size:'86.5″ W × 37.5″ D × 34.5″ H · 19.25″ seat height',download:'35.5 MB ZIP',
      groups:[['3D models',models],['Drafting and images',[['DXF','Front, right, rear and plan views at 1:1 in inches'],['PNG','Five transparent views, 2400 × 2400 px each']]],['3D printing',prints],['Documentation',[['TXT','Setup and import notes']]]],
      previews:[['Four model views','/preview/cognac-tufted-sofa-views.jpg'],['CAD drawing','/preview/cognac-tufted-sofa-cad.jpg']],
      note:'For a 1:24 miniature, set the width to 91.55 mm and scale uniformly. Check fine details and supports in your slicer. This model has not been physically test printed.'
    },
    'cognac-leather-rolled-arm-sofa':{
      intro:lead("A seven-foot sofa with a curved back, three fitted cushions, pleated rolled arms and brass nailheads. The matching Cognac Leather Rolled-Arm Club Chair is sold separately."),
      size:'84″ W × 37″ D × 38″ H',download:'83.9 MB ZIP',
      groups:[['3D models',models],['Drafting and images',[['DXF','Front, right, rear and plan views at 1:1 in inches'],['PNG','Five transparent views, 2400 × 2400 px each']]],['3D printing',prints],['Documentation',[['TXT','Setup and import notes']]]],
      previews:[['Four model views','/preview/cognac-sofa-views.jpg'],['CAD drawing','/preview/cognac-sofa-cad.jpg']],
      note:'For a 1:24 miniature, set the print width to 88.9 mm and scale uniformly. Check fine details and supports in your slicer. No physical test print was performed.'
    },
    'cognac-leather-rolled-arm-club-chair':{
      intro:lead("A deep leather club chair with pleated arms, brass nailheads and turned walnut feet."),
      size:'40″ W × 37″ D × 38″ H',download:'104.6 MB ZIP',
      groups:[['3D models',models],['Drafting and images',[['DXF','Four views at 1:1 scale in inches'],['PNG','Five transparent views, 2400 × 2400 px each']]],['3D printing',prints]]
    },
    'victorian-cane-back-armchair':{
      intro:lead("A carved walnut armchair with a scalloped crest, open cane back and linen seat."),
      size:'Approx. 26.3″ W × 27.4″ D × 41″ H',download:'68.9 MB ZIP',
      groups:[['3D models',models],['Drafting and images',[cad,['PNG','Five transparent views']]],['3D printing',prints]],
      note:'Check the fine cane weave before printing at miniature scale.'
    },
    'burgundy-wingback-chair':{
      intro:lead("A tufted burgundy leather wingback chair on casters.", "a 3D model of a tufted leather wingback on casters."),
      size:'Approx. 29.2″ W × 29″ D × 46.4″ H',download:'41.1 MB ZIP',
      groups:[['3D models',[...models,['GLB','Binary glTF model'],['DAE','Two COLLADA models']]],['Drafting and images',[['DXF','Front, side, rear and top views'],['PNG','Five transparent views and a grain texture'],['JPG','Six material textures']]],['Supporting files',extras]]
    },
    'amish-shaker-chair':{
      intro:lead("A ladder-back chair with curved slats, turned posts and a woven rush seat."),
      download:'18.8 MB ZIP',
      groups:[['3D models',[...models,['DAE','COLLADA model']]],['Images and textures',[['JPG','Three wood and rush textures'],['PNG','Five chair views and three bump maps']]],['Supporting files',extras]]
    },
    'floral-archive':{
      intro:lead("24 small-scale floral wallpapers, from subdued botanical patterns to colorful chintz.", "a collection of 24 small-scale floral wallpaper designs in PNG and SVG, from subdued botanical patterns to colorful chintz."),
      size:'24″ × 120″ per panel',download:'12 ZIP files · Approx. 1.06 GB total',
      groups:[['Artwork and formats',[['PNG','Upscaled to 7200 × 36,000 px at 300 dpi'],['SVG','Simplified, scalable vector artwork'],['SVG','Raster-backed artwork']]],['Also included',[['Originals','Source artwork'],['Previews','Horizontal pattern repeats']]]],
      note:'Print a proof first if the wallpaper will be viewed up close.'
    },
    railings:{
      intro:'24 Art Deco railing designs for architectural elevations and scenic compositions.',
      download:'57.9 MB ZIP',groups:[['Included files',[['PNG','24 individual railing designs'],...docs]]]
    },
    gold:{
      intro:lead("Gold acanthus flourishes for decorative borders and architectural details.", "a set of 20 SVG acanthus flourishes for decorative borders and architectural details."),
      download:'6.9 MB ZIP',groups:[['Included files',[
        ['SVG','20 individual ornament files and one sheet with all 20 designs'],
        ['TXT','README.txt']
      ]]]
    },
    marble:{
      intro:'A deep teal surface with a marbled pattern.',
      size:'1254 × 1254 px',download:'2.2 MB',groups:[['Included file',[['PNG','One marble texture']]]]
    },
    'metal-bundle':{
      intro:'Gold ornament, railings and decorative accents for period interiors.',
      download:'2 ZIP files and 2 PNGs · 67.8 MB total',
      groups:[['Files by collection',[['Vector','Gold Acanthus Ornaments'],['PNG','24 Art Deco Railings'],['JPG','Railing collection image'],['TXT','Railing guide and license'],['PNG','Antique Gold Double-Ring Frame'],['PNG','Antique Gold Acanthus Crest']]]]
    }
  };
  const item=specs[p.id];
  if(mode==='data')return item||{intro:p.desc||p.name,groups:[]};
  // The page is server-rendered. The browser's product window keeps its summary.
  if(mode==='page'){
    const intro=definitions.productIntro(p,item?.intro,includedFormats(item?.groups||[]),seoById);
    if(!item)return '<p>'+esc(intro)+'</p>';
    item.intro=intro;
  }
  if(!item) return '<p>'+esc(p.desc||p.name)+'</p>';
  const row=([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>';
  const facts=[['Download',item.download]];
  if(item.size)facts.unshift([item.sizeLabel||'Size',item.size]);
  const formats=item.groups.flatMap(([,rows])=>rows.map(([label])=>label));
  const complete=formats.includes('SKP')&&formats.includes('DXF')&&formats.includes('PNG');
  const workflowCopy=complete?'<div class="workflow-pack"><strong>One asset. The complete design workflow.</strong>Use the matching images for concept development and presentation, the 3D models for building and rendering your scene, and the CAD views for drafting and documentation.</div>':formats.includes('SKP')&&formats.includes('PNG')?'<div class="workflow-pack"><strong>Designed for more than one stage.</strong>Use the images for concept development and presentation, and the 3D models to build and render your scene. See the included formats below.</div>':'';
  return '<section class="file-specs"><p>'+esc(item.intro)+'</p>'+workflowCopy+
    (item.reference?'<p class="spec-note"><a href="'+esc(item.reference)+'" target="_blank" rel="noopener noreferrer"><u>View the reference '+esc(item.referenceType||'sofa')+' on '+esc(item.referenceStore||'Wayfair')+'</u> ↗</a><br>For sourcing only. Digital Design Supply is independent and has no affiliation with or endorsement from the manufacturer or retailer.</p>':'')+
    '<dl class="spec-facts">'+facts.map(row).join('')+'</dl>'+
    item.groups.map(([title,rows])=>'<h3>'+esc(title)+'</h3><dl>'+rows.map(row).join('')+'</dl>').join('')+
    licenceLink+
    (item.note?'<p class="spec-note">'+esc(item.note)+'</p>':'')+
    (item.previews?'<p class="spec-note">'+item.previews.map(([label,url])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(label)+'</a>').join(' · ')+'</p>':'')+'</section>';
}
const specStyle=`<style>${licenceCss}
.hero .hero-inner{padding-block:18px 21px;gap:9px}
.hero h1{font-size:clamp(28px,3.4vw,48px);line-height:1.08;letter-spacing:-.045em;max-width:100%;text-wrap:balance}
@media(max-width:760px){.hero .hero-inner{padding-block:13px 15px;gap:8px}.hero h1{font-size:clamp(17px,4.8vw,32px);line-height:1.12;letter-spacing:-.045em}}
.workflow{margin-top:6px;padding-top:15px;border-top:1px solid #ffffff30}
.workflow-note{font-size:12px;color:#dce6de;margin:0}
.file-specs .workflow-pack{background:#e7ebe3;border-left:3px solid #789332;padding:10px 12px;border-radius:5px;margin:12px 0;font-size:13px;line-height:1.5}
.file-specs .workflow-pack strong{display:block;color:var(--teal);margin-bottom:3px}
.collection-intro{color:var(--ink);font-size:15px;line-height:1.5;margin:0 0 16px;text-wrap:pretty}
.collection-intro strong,.card-files b{color:var(--teal);font-weight:700}
.card-files{list-style:none;padding:10px 0 0;margin:0 0 14px;border-top:1px solid var(--line);font-size:13px;line-height:1.42;overflow-wrap:anywhere}
.card-files li+li{margin-top:4px}
.card-files b{margin-right:.2em}
.card-files .card-size{color:var(--muted);font-variant-numeric:tabular-nums}
.seo-grid>li:has(.card-files){min-width:0}
.seo-grid .card-files{margin:0 12px}
@media(max-width:600px){.card-files{font-size:12px}.collection-intro{font-size:14px}}
.workflow-note .workflow-mobile{display:none}
@media(max-width:760px){
 body:not(.seo-page) .demo-banner{padding:3px 8px;font-size:10px;line-height:1.4}
 body:not(.seo-page) .nav{min-height:0;padding-block:4px 2px;gap:0 8px}
 body:not(.seo-page) .nav .dds-logo{width:210px}
 body:not(.seo-page) .nav .bag{min-height:42px;padding:6px 10px}
 body:not(.seo-page) .nav .links{margin-top:0;gap:1px}
 body:not(.seo-page) .nav .links a,body:not(.seo-page) .nav .links button{min-height:42px;align-items:center;padding:6px 7px;font-size:clamp(11px,3vw,13px)}
 .hero .hero-inner{padding-block:12px;gap:7px}
 .hero h1{font-size:clamp(21px,5.4vw,36px);line-height:1.1;text-wrap:balance}
 .hero-bottom{gap:8px}
 .hero-copy .tagline{font-size:13px;line-height:1.3;margin-bottom:3px}
 .hero-copy .intro{font-size:13px;line-height:1.35}
 .hero .actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:100%;gap:7px}
 .hero .actions .btn{min-height:44px;font-size:14px;padding:7px 5px;text-align:center;line-height:1.2}
 .workflow{margin-top:0;padding-top:8px}
 .workflow-note .workflow-desktop{display:none}
 .workflow-note .workflow-mobile{display:block}
 .workflow-note{font-size:11px;line-height:1.3}
 body:not(.seo-page) #shop{padding-top:13px}
 body:not(.seo-page) #shop,body:not(.seo-page) #bundles,body:not(.seo-page) #about{scroll-margin-top:94px}
 body:not(.seo-page) #shop .section-head{margin-bottom:8px}
 body:not(.seo-page) #shop .section-head h2{font-size:26px}
 body:not(.seo-page) #shop .filters{padding:6px 0;gap:6px;margin-bottom:10px;grid-template-columns:minmax(0,1fr)}
 body:not(.seo-page) #shop .categories{gap:3px}
 body:not(.seo-page) #shop .categories button{flex:1;min-height:44px;padding:6px;font-size:12px;white-space:normal}
 body:not(.seo-page) #shop .filtertools{gap:5px}
 body:not(.seo-page) #shop .filters input,body:not(.seo-page) #shop .filters select{min-height:44px;font-size:16px;padding-block:6px;text-overflow:ellipsis}
 #shop .searchbox::before{top:calc(50% - 8px)}
 #shop .searchbox::after{top:calc(50% + 3px)}
 #products .card-actions .mini{display:flex;align-items:center;justify-content:center;gap:4px;min-height:44px;font-size:13px}
 #modal:is(.drawer,:has(.detail)) .close{width:44px;height:44px;top:4px;right:6px}
 #modal .detail .share-button{min-height:44px;top:4px;right:58px}
 .sf-viewer .sf-viewer-bar button{min-height:44px}
}
@media(max-width:540px){
 body:not(.seo-page) #shop .categories button{flex-basis:30%}
}

.detail>div{min-width:0}
.detail h2{text-wrap:balance}
.file-specs{font-size:14px;line-height:1.42;overflow-wrap:anywhere}
.file-specs>p:first-child{font-size:15px;line-height:1.5}
.file-specs dl{margin:0}
.file-specs dl>div{display:grid;grid-template-columns:6.1em minmax(0,1fr);gap:8px;padding:5px 0;border-bottom:1px solid var(--line)}
.file-specs dt{font-weight:700;font-size:13px;align-self:baseline;color:var(--teal)}
.file-specs dd{margin:0}
.file-specs h3{font:750 12px/1.4 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;margin:17px 0 3px;color:var(--teal)}
.file-specs .spec-facts{background:var(--paper);padding:7px 12px;border-radius:7px}
.file-specs .spec-facts>div{padding:3px 0;border:none}
.file-specs .spec-note{font-size:13px;color:#49534e}
@media(max-width:480px){.file-specs dl>div{grid-template-columns:5.3em minmax(0,1fr)}.file-specs .spec-facts{padding:6px 8px}}
</style>`;
function isChair(p){return p.category==='Furniture'&&/chair/i.test(p.name)}
function isSofa(p){return p.kind!=='bundle'&&p.category==='Furniture'&&/\b(?:sofa|loveseat|sectional|couch|chaise)\b/i.test(p.name)&&!isChair(p)}
function decorativeDetailType(p){
 const type=String(p.subcategory||'').toLowerCase(),name=String(p.name||'');
 const exact={'newel posts':'Newel Posts',capital:'Capitals',capitals:'Capitals',corbel:'Corbels',corbels:'Corbels',cartouche:'Cartouches',cartouches:'Cartouches',molding:'Moldings',moldings:'Moldings',moulding:'Moldings',mouldings:'Moldings',ornament:'Ornaments',ornaments:'Ornaments'};
 if(Object.hasOwn(exact,type))return exact[type];
 if(/\bcapitals?\b/i.test(name))return 'Capitals';
 if(/\bcorbels?\b/i.test(name))return 'Corbels';
 if(/\bcartouches?\b/i.test(name))return 'Cartouches';
 if(/\b(?:mouldings?|moldings?|cornices?)\b/i.test(name))return 'Moldings';
 return 'Ornaments';
}
function shopCollection(p){
 if(p.category==='Lighting')return 'light-fixtures';
 if(p.room==='Millwork'||p.category==='Ornament'||p.category==='Decorative Details'||(p.category==='Architecture'&&(decorativeDetailType(p)!=='Ornaments'||/\b(?:ornaments?|rosettes?|onlays?|appliques?)\b/i.test(p.name||''))))return 'decorative-details';
 if(p.category!=='Furniture')return '';
 if(/\bbook\s*(?:cases?|shelf|shelves)\b/i.test(p.name))return 'bookcases';
 if(isChair(p))return 'chairs';
 if(isSofa(p))return 'sofas';
 if(/\btables?\b/i.test(p.name))return 'tables';
 if(/\b(?:cabinets?|credenzas?|sideboards?|buffets?|(?:media|tv) (?:consoles?|stands?))\b/i.test(p.name))return 'cabinets-and-storage';
 return '';
}
// New listings can supply any room label. Keep untagged pieces discoverable too.
function productRoom(p){
 if(p.room?.trim())return p.room.trim();
 if(shopCollection(p)==='decorative-details')return 'Ornaments';
 if(shopCollection(p)==='light-fixtures')return p.subcategory?.trim()||'Other';
 if(/\b(outdoor|patio|garden|porch|adirondack)\b/i.test(p.name))return 'Outdoor';
 if(/\b(dining|bistro|kitchen)\b/i.test(p.name))return 'Dining';
 if(/\b(office|desk|task|executive)\b/i.test(p.name))return 'Office';
 if(isSofa(p)||/\b(armchair|lounge|club|recliner|wingback)\b/i.test(p.name))return 'Living Room';
 return 'Other';
}

// Keep a product's original share route and allow outdoor pieces and sets
// to appear together in a second collection. Used on the server and in the shop.
function inCollection(p,slug){
 if(slug==='outdoor-furniture')return p.category==='Furniture'&&productRoom(p)==='Outdoor';
 return p.kind!=='bundle'&&shopCollection(p)===slug;
}
function outdoorType(p){
 if(p.kind==='bundle'||/\bsets?\b/i.test(p.name))return 'Sets';
 return ({chairs:'Chairs',sofas:'Sofas',tables:'Tables'})[shopCollection(p)]||'Other';
}

// The index is independent of the filtered grid. Using data-open keeps the
// existing detail window, share links and focus return for all entry points.
function decorativeDetailsMenu(items){
 return typeMenu(items,'Decorative Details',['Capitals','Corbels','Cartouches','Moldings','Newel Posts','Ornaments'],decorativeDetailType);
}
function typeMenu(items,title,labels,typeFor){
 const filter=(label,value,active=false)=>'<button type="button" class="detail-type-filter" data-detail-type="'+safeHtml(value)+'" aria-pressed="'+String(active)+'">'+safeHtml(label)+'</button>';
 const sections=labels.map(label=>{
  const products=items.filter(p=>typeFor(p)===label).sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true,sensitivity:'base'}));
  const entries=products.map(p=>'<li><button type="button" data-open="'+safeHtml(p.id)+'" aria-haspopup="dialog">'+safeHtml(p.name)+'</button></li>').join('');
  return '<details><summary>'+safeHtml(label)+' <span class="room-count">'+products.length+'</span></summary><ul><li>'+filter('View all '+label,label)+'</li>'+entries+(entries?'':'<li class="detail-empty">No products yet</li>')+'</ul></details>';
 }).join('');
 return '<details class="collection-browser" open><summary>Browse by type</summary><nav class="collection-nav" aria-label="'+safeHtml(title)+' by type"><h2>Browse by type</h2><div class="detail-type-reset">'+filter('All '+title+' ('+items.length+')','',true)+'</div>'+sections+'</nav></details><script>('+installTypeFilters.toString()+')();</script>';
}
function installTypeFilters(){
 const menu=document.querySelector('.collection-browser'),narrow=matchMedia('(max-width: 760px)');
 const fit=()=>{menu.open=!narrow.matches;};
 fit();narrow.addEventListener('change',fit);
 const buttons=[...menu.querySelectorAll('[data-detail-type]')];
 const setType=type=>buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.detailType===type)));
 for(const button of buttons)button.addEventListener('click',()=>{setType(button.dataset.detailType);render();});
 document.addEventListener('click',e=>{if(e.target.closest('[data-reset-filters]'))setType('');},true);
}
function collectionMenu(items,title){
 if(title==='Decorative Details')return decorativeDetailsMenu(items);
 if(title==='Outdoor Furniture'){
  const labels=['Chairs','Sofas','Tables','Sets','Other'].filter(label=>items.some(p=>outdoorType(p)===label));
  return typeMenu(items,title,labels,outdoorType);
 }
 const rooms=new Map();
 const browseLabel=title==='Light Fixtures'?'type':'room';
 for(const p of items){
  const room=p.room;
  if(!rooms.has(room))rooms.set(room,[]);
  rooms.get(room).push(p);
 }
 const byName=(a,b)=>a.localeCompare(b,'en',{numeric:true,sensitivity:'base'});
 const labels=[...rooms.keys()].sort((a,b)=>(a==='Other')-(b==='Other')||byName(a,b));
 const sections=labels.map(room=>{
  const products=rooms.get(room).sort((a,b)=>byName(a.name,b.name));
  const entries=products.map(p=>
   `<li><button type="button" data-open="${safeHtml(p.id)}" aria-haspopup="dialog">${safeHtml(p.name)}</button></li>`
  ).join('');
  return `<details${rooms.size===1?' open':''}>
   <summary>${safeHtml(room)} <span class="room-count">${products.length}</span></summary>
   <ul>${entries}</ul>
  </details>`;
 }).join('');
 return `<details class="collection-browser" open>
  <summary>Browse by ${browseLabel}</summary>
  <nav class="collection-nav" aria-label="${safeHtml(title)} by ${browseLabel}">
   <h2>Browse by ${browseLabel}</h2>${sections}
  </nav>
 </details>
 <script>
 (() => {
  const menu = document.querySelector('.collection-browser');
  const narrow = matchMedia('(max-width: 760px)');
  const fitMenu = () => { menu.open = !narrow.matches; };
  fitMenu();
  narrow.addEventListener('change', fitMenu);
 })();
 </script>`;
}
// Embedded in each storefront. Only public product metadata is indexed.
function createProductSearch(){
 const tags={
  'antique-bronze-patio-dining-set':'dining set garden',
  'acanthus-leaf-corbel':'acanthus leaf leaves carved bracket mantel shelf cornice scrolls trim millwork relief decorative moulding molding',
  'double-scroll-corbel':'corbel bracket shelf mantel cornice scroll tapered trim architectural millwork moulding molding ornament',
  'oval-scroll-cartouche':'oval cartouche onlay applique acanthus leaves scroll ornate molding moulding decorative panel door trim millwork relief',
  'carved-scroll-pilaster-capital':'corinthian column pilaster capitals acanthus leaves volutes molding moulding decorative trim ornament millwork architecture classical relief',
  'flat-cap-oak-newel-post':'stairs staircase stairway railing banister balustrade newel posts square wood red oak box flat cap adjustable sleeve molding millwork',
  'barley-twist-oak-newel-post':'stairs staircase stairway railing banister balustrade newel posts square wood red oak barley twist spiral carved ball finial turned millwork',
  'red-oak-box-newel-post':'stairs staircase stairway railing banister balustrade newel posts square wood oak box cap molding millwork',
  'ball-top-newel-post':'stairs stairway staircase banister railing balustrade starting post newel turned wood poplar finial millwork',
  'corinthian-leaf-capital':'pilaster capitals column classical acanthus leaves carved volute rosette ornament architecture moulding molding millwork trim relief',
  'chestnut-chesterfield-armchair':'chesterfield brown leather tufted nailhead rolled arm victorian traditional lounge seating ',
  'chestnut-chesterfield-loveseat':'chesterfield brown leather tufted nailhead rolled arm victorian traditional lounge seating two seat sofa couch',
  'gray-beige-round-arm-sofa':'ikea saltmyran oreryd oereryd 50618518 506.185.18 sofa couch 3 seat three seater contemporary greige gray beige woven fabric bench cushion round arms black legs piping',
  'low-arm-sectional-with-chaise':'ikea kivik somneryd four seat 4 seat living room sofa sectional couch l shaped right chaise lounge beige fabric piping',
  'blue-velvet-chaise':'chaise longue lounge daybed armless tufted navy velvet living room sofa bolster nailhead',
  'chestnut-chesterfield-sofa':'chesterfield brown leather tufted nailhead rolled arm victorian traditional lounge seating ',
  'chestnut-chesterfield-set':'chesterfield brown leather tufted nailhead rolled arm victorian traditional lounge seating sofa loveseat armchair bundle',
  'wave-front-walnut-credenza-71':'sideboard buffet dining room cabinet',
  'carved-mango-wood-media-console-82':'tv stand entertainment center media cabinet',
  'cherry-slat-bookcase':'bookshelf bookshelves low shelving storage office cherry wood craftsman mission arts crafts slats adjustable shelf',
  'staggered-grid-bookcase':'bookshelf bookshelves shelving geometric storage office industrial open metal black frame wire grid rustic brown wood etagere',
  'eight-bay-walnut-bookcase':'bookshelf bookshelves shelving storage office walnut mid century cube cubby cubbies 8 bay tapered legs',
  'geometric-half-moon-bookcase-set':'bookshelf bookshelves shelving storage office half moon semicircle circular geometric mirrored pair etagere display shelves',
  'sunmory-tree-bookcase':'Sunmory bookshelf bookshelves shelving storage office',
  'ash-tapered-dining-table-200cm':'IKEA LISABO 105.637.73 10563773 200cm 200 cm 78 3/4 ash veneer long tapered dining table birch legs six eight seat',
  'ash-tapered-dining-table':'IKEA LISABO 702.943.39 natural ash veneer rectangular tapered splayed legs dining table',
  'round-pedestal-dining-table-black':'IKEA DOCKSTA 994.188.48 black tulip round pedestal contemporary dining table',
  'antinomia-dining-table':'Emmemobili modern stone Casa Design',
  'lyncohome-walnut-lift-top-coffee-table':'brown storage lift top cocktail table',
  'corvus-oval-dining-table':'Casa Design dining garden',
  'carver-round-nero-dining-table':'Casa Design black circular garden',
  'carver-round-teak-dining-table':'Casa Design brown circular garden',
  'diamond-back-eucalyptus-outdoor-armchair':'IKEA BONDHOLMEN 305.581.72 30558172 brown wooden patio armchair outdoor dining chair slats diamond back garden eucalyptus',
  'round-slatted-eucalyptus-outdoor-dining-table':'IKEA BONDHOLMEN 505.581.90 50558190 brown round outdoor patio dining table garden slats wood eucalyptus',
  'rectangular-slatted-eucalyptus-outdoor-dining-table':'IKEA BONDHOLMEN 005.581.97 00558197 brown rectangular outdoor dining patio garden table eucalyptus wood slats umbrella hole parasol folding legs six seat 6 seater slatted 64 outdoor dining tables',
  'cement-track-arm-loveseat-62':"Crate & Barrel Lounge 294290 Taft Cement light gray grey beige couch loveseat sofa 62 inch",
  'cement-track-arm-apartment-sofa-73':"Crate & Barrel Lounge 520237 Taft Cement light gray grey beige couch 73 inch",
  'cement-track-arm-sofa-83':"Crate & Barrel Lounge 322103 Taft Cement light gray grey beige couch 83 inch",
  'cement-track-arm-sofa-93':"Crate & Barrel Lounge 322117 Taft Cement light gray grey beige couch 93 inch",
  'cement-track-arm-grande-sofa-105':"Crate & Barrel Lounge 519752 Taft Cement light gray grey beige couch 105 inch",
  'cement-track-arm-sofa-bundle':"cement sofa bundle five sizes 62 73 83 93 105 loveseat apartment grande",
  'ash-dining-set':'IKEA LISABO dining set bundle 140 cm 200 cm tables curved back upholstered chairs',
  'eucalyptus-outdoor-dining-seating-set':'IKEA BONDHOLMEN armchair chair bench loveseat patio garden round rectangular tables four piece furniture set bundle',
  'upholstered-ash-dining-chair':'IKEA LISABO Tallmyra 905.610.44 90561044 white black woven gray grey upholstered padded wood birch ash dining chair curved back',
  'caramel-boucle-club-chair':'Joss and Main Crestino J110866257 caramel boucle club chair accent armchair',
  'green-swivel-barrel-chair':'Joss and Main Munehito green boucle barrel accent swivel lounge chair J110820182',
  'black-high-back-swivel-chair':'IKEA MILLBERGET 004.893.97 00489397 Murum black high back executive desk chair office swivel computer task padded loop arms casters',
  'black-mesh-office-chair':'IKEA CENTERHALV 106.011.24 10601124 black mesh ergonomic rolling task chair computer desk office swivel lumbar casters',
  'curved-back-ash-dining-chair':'IKEA LISABO 004.572.35 00457235 ash veneer birch pale wood Scandinavian curved back dining kitchen chair unupholstered bent plywood',
  'woven-rattan-outdoor-armchair':'IKEA ULVEVÄR ULVEVAR ULVEVAER 006.088.33 00608833 plastic synthetic woven wicker resin rattan brown garden patio outdoor armchair',
  'slatted-acacia-outdoor-reclining-chair':'IKEA NÄMMARÖ NAMMARO NAEMMAROE 505.103.01 50510301 folding foldable patio recliner wooden armchair garden outdoor slats light brown stained acacia',
  'spool-201-outdoor-lounge-chair':'Roda Casa Design woven patio',
  'diamond-back-eucalyptus-outdoor-loveseat':'IKEA BONDHOLMEN 805.581.84 80558184 wooden two seat two seater 2 seat patio sofa bench brown slats diamond lattice garden',
  'spool-202-outdoor-sofa':'Roda Casa Design woven patio',
  'flows-3-seater-outdoor-sofa':'Casa Design patio three seater',
  'stone-gray-cloud-sectional-with-ottoman':'Latitude Run L shaped sofa chaise',
  'cognac-tufted-mid-century-sofa':'Corrigan Studio Mariessa brown Napa leather vintage',
  'cognac-leather-rolled-arm-sofa':'brown round arm',
  'caramel-tufted-mid-century-armchair':'17 Stories Havva brown vintage',
  'black-quilted-executive-chair':'Inbox Zero Loriece ergonomic desk task office',
  'dark-mahogany-bentwood-chair':'brown cafe bistro dining',
  'cognac-leather-rolled-arm-club-chair':'brown round arm armchair',
  'victorian-cane-back-armchair':'antique traditional caning',
  'burgundy-wingback-chair':'red desk rolling office caster',
  'amish-shaker-chair':'traditional dining kitchen ladder back'
 };
 const aliases={couch:'sofa',couches:'sofa',settee:'sofa',settees:'sofa',sofas:'sofa',chairs:'chair',armchairs:'armchair',tables:'table',desk:'office',grey:'gray',wooden:'wood',aluminium:'aluminum',bookshelves:'bookshelf',bookshelf:'bookcase',bookcases:'bookcase',cabinets:'cabinet',credenzas:'credenza',consoles:'console',garden:'outdoor',patio:'outdoor',exterior:'outdoor',round:'circular',faux:'artificial',midcentury:'mid century',three:'3',upholstered:'upholstery'};
 function words(value){
  return (String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[a-z0-9]+/g)||[]).map(w=>aliases[w]||w).join(' ').split(' ').filter(Boolean);
 }
 function close(a,b){
  if(a.length<4||b.length<4||Math.abs(a.length-b.length)>1||/\d/.test(a+b))return false;
  if(a.length>b.length)return close(b,a);
  let i=0;
  while(i<a.length&&a[i]===b[i])i++;
  if(a.length<b.length)return a.slice(i)===b.slice(i+1);
  return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
 }
 const index=new WeakMap();
 function score(p,terms,fuzzy){
  if(!index.has(p)){
   const tokens=new Map();
   for(const [field,weight] of [[p.name,12],[[shopCollection(p),p.material,p.era,p.room,p.category,p.brand,p.manufacturer,p.tags,tags[p.id],p.id.startsWith('antique-bronze-patio-')?'Astoria Grand':''].join(' '),8],[p.desc,3]]){
    for(const w of words(field))if(!tokens.has(w))tokens.set(w,weight);
   }
   index.set(p,{tokens,title:words(p.name).join(' ')});
  }
  const {tokens,title}=index.get(p);
  let total=title===terms.join(' ')?100:0;
  for(const term of terms){
   if(term==='cabinet'&&shopCollection(p)!=='cabinets-and-storage')return 0;
   if(['chair','sofa','table'].includes(term)&&shopCollection(p)!==term+'s')return 0;
   let best=tokens.get(term)||0;
   if(!best)for(const [w,weight] of tokens){
    if(w.startsWith(term)||term.length>=4&&w.includes(term))best=Math.max(best,weight*.65);
    else if(fuzzy&&close(term,w))best=Math.max(best,weight*.2);
   }
   if(!best)return 0;
   total+=best;
  }
  return total;
 }
 const input=$('search'),box=document.createElement('div'),menu=document.createElement('div');
 box.className='search-wrap';
 input.parentElement.before(box);
 box.append(input.parentElement,menu);
 menu.id='product-suggestions';
 menu.hidden=true;
 menu.setAttribute('role','listbox');
 menu.setAttribute('aria-label','Suggested products');
 input.setAttribute('role','combobox');
 input.setAttribute('aria-autocomplete','list');
 input.setAttribute('aria-controls',menu.id);
 input.setAttribute('autocomplete','off');
 let matches=[],selected=-1;
 function hide(){
  menu.hidden=true;
  selected=-1;
  input.removeAttribute('aria-activedescendant');
  input.setAttribute('aria-expanded','false');
 }
 function suggest(){
  hide();
  if(!input.value.trim()||!matches.length||document.activeElement!==input)return;
  menu.replaceChildren(...matches.slice(0,5).map((p,i)=>{
   const item=document.createElement('div');
   item.id='suggestion-'+i;
   item.setAttribute('role','option');
   item.setAttribute('aria-selected','false');
   item.textContent=p.name;
   item.onmousedown=e=>e.preventDefault();
   item.onclick=()=>openProduct(i);
   return item;
  }));
  menu.hidden=false;
  input.setAttribute('aria-expanded','true');
 }
 function openProduct(i){
  hide();
  detail(matches[i].id);
 }
 input.addEventListener('focus',suggest);
 input.addEventListener('click',suggest);
 input.addEventListener('blur',hide);
 input.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'&&!menu.hidden){e.preventDefault();e.stopPropagation();hide();return}
  if(e.key==='Enter'){
   e.preventDefault();
   if(selected>=0)openProduct(selected);
   else hide();
   return;
  }
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  if(menu.hidden)suggest();
  if(menu.hidden)return;
  e.preventDefault();
  const items=menu.children,n=items.length;
  selected=e.key==='ArrowDown'?(selected+1)%n:selected<=0?n-1:selected-1;
  for(const item of items)item.setAttribute('aria-selected',String(item===items[selected]));
  input.setAttribute('aria-activedescendant',items[selected].id);
  items[selected].scrollIntoView({block:'nearest'});
 });
 hide();
 return function search(list,q,filtered){
  const terms=words(q);
  const typeFor=collectionPage==='decorative-details'?decorativeDetailType:collectionPage==='outdoor-furniture'?outdoorType:null;
  const detailType=typeFor?(document.querySelector('[data-detail-type][aria-pressed="true"]')?.getAttribute('data-detail-type')||''):'';
  matches=list.filter(p=>(!collectionPage||inCollection(p,collectionPage))&&(!detailType||typeFor(p)===detailType));
  if(q){
   const ranked=fuzzy=>matches.map(p=>({p,rank:score(p,terms,fuzzy)}))
    .filter(x=>x.rank).sort((a,b)=>b.rank-a.rank||a.p.name.localeCompare(b.p.name)).map(x=>x.p);
   const exact=terms.length?ranked(false):[];
   matches=exact.length||!terms.length?exact:ranked(true);
  }
  suggest();
  if(q||filtered||detailType)return {products:matches,groups:[],count:matches.length};
  return groupShopItems(list,catalog,collectionPage);
 };
}

function groupShopItems(matching,catalog,collection){
 const products=matching.filter(p=>inCollection(p,collection));
 const groups=[];
 if(!collection){
  for(const id of collectionSlugs){
   if(matching.some(p=>inCollection(p,id))){
    const items=catalog.filter(p=>p.active&&inCollection(p,id));
    groups.push({id,items});
   }
  }
 }
 return {products,groups,count:products.length+groups.length};
}
// A collection tile can show just one crop of the full reference sheet.
function previewAlt(p,tile=false){
 const name=p.name+', ';
 switch(p.id){
  case 'beige-ash-pendant-lamp': return name+(tile?'beige steel shade on a looped cord':'two hanging heights with close-ups of the ceiling cup and ash adjuster');
  case 'textured-black-gooseneck-wall-sconce': return name+(tile?'curved arm with a flared black metal shade and round wall plate':'three-quarter, front, right side and underside views with a close-up of the optional bulb lit');
  case 'matte-white-outdoor-lantern-wall-sconce': return name+(tile?'lit matte white lantern with curved glass and a wall-mounted sensor':'lit three-quarter view, a close-up of the roof and glass, and front, right side and top views');
  case 'black-bell-shade-wall-sconce': return name+(tile?'black bell shade on a braced arm':'three-quarter view, a close-up of the wall mount, and front, right side and top views');
  case 'bronze-mission-outdoor-wall-sconce': return name+(tile?'lit pearl glass behind a tapered bronze grille':'lit and unlit views of a wall lantern with a bronze grille and a motion sensor');
  case 'fluted-off-white-ceramic-pendant-lamp': return name+(tile?'fluted stoneware shade with a brass-tone collar':'shade detail, full hanging length, ceiling canopy and open socket');
  case 'stockholm-2025-pendant-lamp': return name+(tile?'with two tiers of clear glass tubes':'with clear glass tubes and a brass frame at 50 cm and 80 cm drops');
  case 'lauters-floor-lamp': return name+(tile?'extended to 151 cm':'lowered and extended heights with a white drum shade and ash tripod');
  case 'forsa-work-lamp': return name+(tile?'raised pose':'raised and standard poses with a close-up of the spring and pivot');
  case 'gullsudare-pendant-shade': return name+(tile?'three-quarter view':'three-quarter view, cutaway showing the paper interior, and upper rim with clip');
  case 'acanthus-leaf-corbel': return name+'three-quarter, front and left views showing the carved leaves and side scroll';
  case 'double-scroll-corbel': case 'corinthian-leaf-capital':
   return name+'three-quarter, front and left views';
  case 'carved-scroll-pilaster-capital': case 'oval-scroll-cartouche':
   return name+'three-quarter, front, right, top and bottom views';
  case 'ball-top-newel-post': return name+'front and three-quarter views with finial and turning details';
  case 'barley-twist-oak-newel-post': return name+'front and three-quarter views with finial and twist details';
  case 'red-oak-box-newel-post': return name+'front and three-quarter views with cap and collar details';
  case 'flat-cap-oak-newel-post': return name+'front and three-quarter views with cap and sleeve details';
  case 'gold': return name+'reference sheet of acanthus leaves and scrolls';
  case 'floral-archive': return name+'a selection of floral wallpaper patterns';
  case 'chestnut-chesterfield-set': return name+'three-quarter views of the sofa, loveseat and armchair';
  case 'ash-dining-set': return name+'140 cm and 200 cm tables with matching wood and upholstered chairs';
  case 'eucalyptus-outdoor-dining-seating-set': return name+'diamond-back armchair, two-seat bench, round and rectangular dining tables';
  case 'spool-201-202-outdoor-set': return name+'lounge chair and two-seat sofa reference views';
  case 'antique-bronze-patio-dining-set': return name+'table with four chairs and separate chair and table views';
  case 'lyncohome-walnut-lift-top-coffee-table':
   return name+(tile?'three-quarter view with the top closed':'views with the top open and closed');
  case 'diamond-back-eucalyptus-outdoor-loveseat': return name+(tile?'three-quarter view':'brown slatted seat and twin diamond backrest');
  case 'spool-202-outdoor-sofa': case 'flows-3-seater-outdoor-sofa':
   return name+(tile?'front view':'three-quarter, front, right, rear and top views');
  case 'cognac-tufted-mid-century-sofa': case 'cognac-leather-rolled-arm-sofa':
   return name+(tile?'front view':'front, side and rear views with an armrest detail');
  case 'spool-201-outdoor-lounge-chair': case 'carver-round-nero-dining-table': case 'carver-round-teak-dining-table':
   return name+(tile?'three-quarter view':'three-quarter, front, right, rear and top views');
  case 'diamond-back-eucalyptus-outdoor-armchair':
  case 'upholstered-ash-dining-chair': return name+(tile?'three-quarter view of the woven seat and curved ash back':'three-quarter, front, right, rear and plan views');
  case 'caramel-boucle-club-chair': return name+'three-quarter, front, side, plan views with a caramel bouclé close-up';
  case 'green-swivel-barrel-chair': return name+'three-quarter, front, right side and plan views with a close-up of green bouclé upholstery';
  case 'black-high-back-swivel-chair': return name+'three-quarter, front, right side and rear views with a close-up of the upholstery and padded arm';
  case 'black-mesh-office-chair': return name+'three-quarter, front, right side and rear views with a close-up of the lumbar support';
  case 'curved-back-ash-dining-chair': return name+'three-quarter, front and right views of the curved ash back, molded seat and tapered legs';
  case 'woven-rattan-outdoor-armchair': return name+(tile?'three-quarter view of the brown woven seat, curved arms and open back':'three-quarter, front, right side and top views with a close-up of the curved woven arm');
  case 'slatted-acacia-outdoor-reclining-chair':
  case 'chestnut-chesterfield-armchair': case 'chestnut-chesterfield-loveseat': case 'chestnut-chesterfield-sofa':
  case 'gray-beige-round-arm-sofa':
  case 'low-arm-sectional-with-chaise': case 'blue-velvet-chaise': case 'antique-bronze-patio-chair':
   return name+(tile?'three-quarter view':'three-quarter, front and right views');
  case 'amish-shaker-chair': case 'caramel-tufted-mid-century-armchair': case 'black-quilted-executive-chair':
  case 'dark-mahogany-bentwood-chair': case 'cognac-leather-rolled-arm-club-chair':
  case 'victorian-cane-back-armchair': case 'burgundy-wingback-chair':
   return name+(tile?'three-quarter view':'front, side and rear views with a close-up detail');
  case 'cherry-slat-bookcase': return name+(tile?'three-quarter view':'three-quarter, front and left views');
  case 'staggered-grid-bookcase': return name+(tile?'three-quarter view':'three-quarter, front, right and top views');
  case 'geometric-half-moon-bookcase-set':
   return name+(tile?'three-quarter view of the pair':'front view of the pair and separate left and right units');
  case 'sunmory-tree-bookcase': return name+(tile?'three-quarter view':'three-quarter view and six orthographic views');
  case 'round-slatted-eucalyptus-outdoor-dining-table':
  case 'rectangular-slatted-eucalyptus-outdoor-dining-table':
  case 'carved-mango-wood-media-console-82': return name+'three-quarter, front, left side and interior views with a close-up of the honeycomb carving';
  case 'wave-front-walnut-credenza-71': return name+'three-quarter, front and right side views, a close-up of the sculpted walnut and a view with the right door and lower drawer open';
  case 'double-sided-walnut-bookcase-68': return name+'three-quarter, front and right side views, a close-up of the stepped brackets and a view with the cabinet doors hidden';
  case 'black-steel-and-pine-storage-bundle': return name+'TV console with shelving in three-quarter view, pine corner detail, both bookcase widths and media console with center door open';
  case 'black-steel-and-pine-bookcase': return name+'three-quarter, front and right side views with close-ups of the curved corner plate and diamond mesh shelf';
  case 'cream-chaise-sectional-and-ottoman': return name+'three-quarter, front, right side and plan views with a close-up of the side cushion';
  case 'honey-acacia-media-console': return name+'three-quarter, front, right side and rear views with a detail of the open shelves and tapered leg';
  case 'black-steel-and-pine-media-console': return name+'three-quarter, front and right side views, the center door open and a close-up of the hinge and diamond mesh';
  case 'black-steel-and-pine-tv-console-with-shelving': return name+'both pieces in three-quarter, front and left side views, an interior view without doors and a close-up of the diamond mesh and loop pulls';
  case 'narrow-black-steel-and-pine-bookcase': return name+'three-quarter, front and right side views with close-ups of the curved corner plate and diamond mesh shelf';
  case 'cement-track-arm-loveseat-62':
  case 'cement-track-arm-apartment-sofa-73':
  case 'cement-track-arm-sofa-83':
  case 'cement-track-arm-sofa-93':
  case 'cement-track-arm-grande-sofa-105': return name+(tile?'three-quarter view of the seat cushions and low track arms':'three-quarter, front, right side and plan views with a close-up of the arm piping and seat seam');
  case 'cement-track-arm-sofa-bundle': return name+'all five widths from 62 to 105 inches with a close-up of the upholstered arm and seat seam';
  case 'stepped-arch-pine-console-72': return name+'three-quarter, front and right side views, a close-up of the stepped arches and an underside view';
  case 'white-stained-pine-bedside-table': return name+'three-quarter, front and right side views, an open drawer detail and a plan with the top removed';
  case 'white-oval-mirror-dressing-table': return name+'three-quarter, front and right side views, an upper drawer close-up and all three drawers open';
  case 'curved-panel-oak-console-82': return name+'three-quarter, front and right side views, a close-up of the curved legs and brass hardware and an underside view';
  case 'ash-tapered-dining-table-200cm': return name+'long ash veneer top with a beveled edge and four tapered birch legs';
  case 'ash-tapered-dining-table': return name+'three-quarter view of pale ash top and tapered legs';
  case 'round-pedestal-dining-table-black':
  case 'antinomia-dining-table': case 'corvus-oval-dining-table': case 'antique-bronze-patio-table': case 'eight-bay-walnut-bookcase':
   return name+(tile?'three-quarter view':'three-quarter, front and top views');
  case 'stone-gray-cloud-sectional-with-ottoman':
   return name+(tile?'three-quarter view':'three-quarter view and close-up of the arm and cushions');
  default: return name+(p.previewViews?.join(', ')||'reference view');
 }
}
function collectionCards(groups){
 // Use the original product art and its matching CAD drawing, without duplicating
 // the entire multi-view sheet or inventing dimensions. Rectangles are source pixels.
 const covers={
  chairs:['Chairs','individual chair','Chestnut Chesterfield armchair',['workflow-chairs.webp',960,366,560,36,390,290],['workflow-chairs.webp',960,366,12,85,252,205]],
  sofas:['Sofas','individual sofa','Cement track arm loveseat',['workflow-sofas.webp',960,366,560,45,390,270],['workflow-sofas.webp',960,366,12,90,252,180]],
  tables:['Tables','individual table','Black pedestal dining table',['workflow-tables.webp',960,366,565,10,390,345],['workflow-tables.webp',960,366,15,75,240,220]],
  bookcases:['Bookcases','design','Geometric half-moon bookcase pair',['geometric-half-moon-bookcase-set-672x560.webp',672,560,20,106,384,380],['geometric-half-moon-bookcase-set-672x560.webp',672,560,420,104,236,181]],
  'cabinets-and-storage':['Cabinets &amp; Storage','storage piece','Wave front walnut credenza',['workflow-cabinets-and-storage.webp',960,366,282,115,270,145],['workflow-cabinets-and-storage.webp',960,366,8,112,265,142]],
  'light-fixtures':['Light Fixtures','design','Bronze mission wall sconce',['workflow-light-fixtures.webp',960,366,600,10,315,350],['workflow-light-fixtures.webp',960,366,51,43,178,288]],
  'decorative-details':['Decorative Details','decorative asset','Double scroll corbel',['workflow-decorative-details.webp',960,366,603,8,310,350],['workflow-decorative-details.webp',960,366,55,32,171,302]],
  'outdoor-furniture':['Outdoor Furniture','design','Antique bronze outdoor dining table and matching chairs',['antique-bronze-patio-dining-set-672x538.webp',672,538,28,105,413,355],['workflow-outdoor-patio-plan.webp',380,365,0,0,380,365]]
 };
 function view(crop,kind,subject,index){
  const [source,sw,sh,x,y,w,h]=crop;
  const drafting=kind==='draft';
  const width=Math.min(drafting?36:68,(drafting?55:83)*w/h/1.5);
  const cropStyle='--crop-ratio:'+w+'/'+h+';--crop-width:'+width.toFixed(3)+'%;--source-width:'+(sw/w*100).toFixed(4)+'%;--source-left:'+(-x/w*100).toFixed(4)+'%;--source-top:'+(-y/h*100).toFixed(4)+'%';
  return `<span class="format-crop format-${kind}" style="${cropStyle}"><img class="format-cover" width="${sw}" height="${sh}" loading="${index<4?'eager':'lazy'}" decoding="async" src="/preview/tiles/${source}" alt="${subject}, ${drafting?'CAD line drawing':'full-color model preview'}"></span>`;
 }
 return groups.map(({id,items},index)=>{
  const [title,noun,subject,render,draft]=covers[id];
  const count=items.length+' '+noun+(items.length===1?'':'s');
  return `<article class="product format-card ${id}-collection">
   <a class="format-link" href="/${id}" aria-label="Browse ${title} collection, ${count}">
    <div class="format-title"><div><h3>${title}</h3><span>${count}</span></div><b aria-hidden="true">→</b></div>
    <div class="format-art">${view(draft,'draft',subject,index)}${view(render,'render',subject,index)}</div>
   </a>
  </article>`;
 }).join('');
}
const collectionStyle=`<style>
.nav-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;justify-self:end;min-width:0}
.website-share{width:42px;height:42px;display:inline-grid;place-items:center;flex:0 0 auto;color:var(--ink);background:transparent;border:1px solid var(--line);border-radius:7px}
.website-share:hover,.website-share[data-copied="true"]{background:var(--surface)}
.website-share .share-confirmation,.website-share[data-copied="true"] .share-symbol{display:none}
.website-share[data-copied="true"] .share-confirmation{display:block}
@media(max-width:760px){.nav-actions{grid-column:2;grid-row:1;gap:6px}.website-share{width:42px;height:42px}}
.collection-page #bundles,.collection-page #about,.collection-page .categories{display:none}
.collection-page #shop{padding-top:28px;min-height:62vh}
.collection-page .collection-back{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:650;color:var(--teal);margin:0 0 18px}
.collection-page .collection-back:hover{text-decoration:underline;text-underline-offset:3px}
.collection-page .section-head h1{font-size:clamp(36px,4.5vw,60px);letter-spacing:-.055em}
.collection-page .filters .filtertools{width:100%;justify-content:flex-start}
.collection-page .filtertools .searchbox{flex:1;max-width:540px}
/* The window can open with the pointer on the edge of Add to bag. Keep its hit area steady. */
.collection-page .sf-purchase .btn:hover{transform:none}
.collection-layout{display:grid;grid-template-columns:clamp(222px,20vw,282px) minmax(0,1fr);gap:clamp(18px,2vw,32px);align-items:start}
.collection-browser{position:sticky;top:88px;min-width:0;overflow:hidden;background:var(--white);border-radius:var(--radius);box-shadow:0 1px 2px #17211e07}
.collection-browser summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:12px;padding:13px 18px;min-height:50px;font-weight:650;color:var(--teal);font-size:14px}
.collection-browser summary::-webkit-details-marker{display:none}
.collection-browser summary::after{content:"";display:block;width:7px;height:7px;flex:none;border:solid currentColor;border-width:0 1.7px 1.7px 0;transform:translateY(-2px) rotate(45deg);margin-right:2px}
.collection-browser details[open]>summary::after,.collection-browser[open]>summary::after{transform:translateY(2px) rotate(225deg)}
.collection-browser>summary,.collection-nav h2{background:var(--teal);color:white;border-radius:var(--radius) var(--radius) 0 0;font-size:15px;letter-spacing:-.02em;font-weight:700;padding:15px 18px;line-height:1.35}
.collection-browser>summary{display:none;justify-content:space-between}
.collection-nav{max-height:calc(100vh - 106px);max-height:calc(100dvh - 106px);overflow-y:auto;scroll-padding-top:54px;border-radius:var(--radius);box-shadow:inset 0 0 0 1px var(--line)}
.collection-nav details{margin-inline:1px}
.collection-nav details+details{border-top:1px solid var(--line)}
.collection-nav details:last-child{margin-bottom:1px}
.collection-nav summary{position:sticky;top:0;gap:14px;background:white}
.collection-nav .room-count{margin-left:auto;font-size:12px;font-weight:600;color:var(--muted);font-variant-numeric:tabular-nums}
.collection-nav summary:hover,.collection-nav button:hover{background:var(--surface)}
.collection-nav details[open] .room-count{color:var(--teal)}
.collection-nav ul{list-style:none;margin:0 12px 13px 18px;padding:0 0 0 6px;border-left:2px solid var(--line)}
.collection-nav button{display:flex;align-items:center;gap:8px;justify-content:space-between;width:100%;text-align:left;overflow-wrap:anywhere;color:var(--teal);background:transparent;padding:9px 8px;min-height:42px;border-radius:6px;font-size:13px;font-weight:520;line-height:1.4;text-wrap:pretty}
.collection-nav button::after{content:"";display:block;flex:none;width:5px;height:5px;border:solid var(--muted);border-width:1.5px 1.5px 0 0;transform:rotate(45deg)}
.collection-nav button:hover{text-decoration:underline;text-underline-offset:3px;color:var(--teal)}
.collection-nav .detail-type-reset{padding:6px 9px;border-bottom:1px solid var(--line)}
.collection-nav .detail-type-filter{font-weight:650}
.collection-nav .detail-type-filter[aria-pressed="true"]{background:var(--surface);font-weight:700;color:var(--teal);box-shadow:inset 3px 0 var(--teal)}
.collection-nav .detail-type-filter::after{display:none}
.collection-nav .detail-empty{color:var(--muted);font-size:13px;padding:10px 8px}
.collection-browser :is(summary,button):focus-visible{outline:3px solid #739b37;outline-offset:-3px}
@media(min-width:761px) and (max-width:1150px){.collection-layout .grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){
 .collection-layout{grid-template-columns:minmax(0,1fr);gap:14px}
 .collection-browser{top:108px;z-index:3;border-radius:8px}
 .collection-browser>summary{display:flex;border-radius:8px;min-height:46px;padding:12px 16px;font-size:14px}
 .collection-browser[open]>summary{border-bottom-left-radius:0;border-bottom-right-radius:0}
 .collection-nav{max-height:45vh;max-height:45dvh;border-radius:0 0 8px 8px}
 .collection-nav h2{display:none}
 .collection-nav button{min-height:44px;font-size:14px}
}
@media(max-width:480px){.collection-layout .prodmeta{flex-wrap:wrap}.collection-layout .prodmeta h3{width:100%;overflow-wrap:anywhere}}
@media(max-height:480px){.collection-browser,.collection-nav summary{position:static}.collection-nav{max-height:none}}
@media(max-width:560px){.collection-page .filters .filtertools{flex-wrap:wrap}.collection-page .filtertools .searchbox{flex:1 1 100%;max-width:none}.collection-page .filtertools select{flex:1;max-width:none}.collection-page .section-head{align-items:center}}
</style>`;

// Use the same published catalog for cards, direct links and social previews.
function installWebsiteShare(){
 const button=document.getElementById('websiteShare');if(!button)return;
 const url='https://digitaldesignsupply.com/';
 button.addEventListener('click',async()=>{
  if(typeof navigator.share==='function'){try{await navigator.share({title:'Digital Design Supply',text:'Digital design assets from first concept to final drawing.',url});return}catch(error){if(error?.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(url);button.dataset.copied='true';button.setAttribute('aria-label','Website link copied');button.title='Website link copied';setTimeout(()=>{delete button.dataset.copied;button.setAttribute('aria-label','Share website');button.title='Share website'},2000)}
  catch{window.prompt('Copy the Digital Design Supply website link:',url)}
 });
}
const template=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').replace('<link rel="icon" type="image/svg+xml" href="/dds-mark.svg">','<link rel="icon" type="image/svg+xml" href="/dds-mark.svg"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">');
const seedStart=template.indexOf('const SEED=')+'const SEED='.length;
const seedEnd=template.indexOf('; const live=',seedStart);
const hiddenIds=new Set(['marble','frame','crest','floral','wallpaper-bundle','textures','deco-wallpaper','deco-bundle','lamps','victorian-bundle','deco','georgian','ornament','victorian']);
const storefrontCatalog=[
 GOOSENECK_SCONCE,
 WHITE_LANTERN,
 BELL_SCONCE,
 MISSION_SCONCE,
 CERAMIC_PENDANT,
 ASH_PENDANT,
 STOCKHOLM,
 LAUTERS,
 FORSA,
 GULLSUDARE,
 ROUND_ARM_SOFA,
 LOW_ARM_SECTIONAL, BLUE_CHAISE, CHESTNUT_ARMCHAIR, CHESTNUT_LOVESEAT, CHESTNUT_SOFA, CHESTNUT_SET,
 CEMENT_62,
 CEMENT_73,
 CEMENT_83,
 CEMENT_93,
 CEMENT_105,
 CEMENT_SET,
 ASH_DINING_SET,

 STORAGE_BUNDLE,
 EUCALYPTUS_SET,
 SPOOL_SET,
 ACANTHUS_CORBEL,
 DOUBLE_SCROLL,
 OVAL_SCROLL,
 SCROLL_CAPITAL,
 CORINTHIAN_LEAF,
 NEWEL,
 OAK_NEWEL,
 FLAT_NEWEL,
 BARLEY_NEWEL,
 CHERRY_SLAT,

 STAGGERED_GRID,
 EIGHT_BAY,
 HALF_MOON,
 SUNMORY,
 WALNUT_DIVIDER,
 STEEL_PINE_BOOKCASE,
 NARROW_STEEL_PINE_BOOKCASE,
 RECTANGULAR_EUCALYPTUS,
 EUCALYPTUS_TABLE,
 WAVE_CREDENZA,
 MANGO_CONSOLE,
 STEEL_PINE_MEDIA,
 STEEL_PINE_SET,
 CREAM_CHAISE,
 HONEY_ACACIA,
 ASH_TABLE_200,
 ASH_TABLE,
 DOCKSTA,
 ANTINOMIA,
 LYNCOHOME,
 PINE_CONSOLE,
 PINE_BEDSIDE,
 OVAL_VANITY,

 OAK_CONSOLE,
 CORVUS,
 PATIO_TABLE,
 CARVER_NERO,
 CARVER_TEAK,
 BONDHOLMEN_ARMCHAIR,
 ASH_PADDED_CHAIR,
 CARAMEL_CLUB,
 GREEN_BARREL,
 HIGH_BACK_SWIVEL,
 BLACK_MESH_CHAIR,
 CURVED_ASH_CHAIR,
 WOVEN_RATTAN_ARMCHAIR,
 ACACIA_RECLINER,
 SPOOL201,
 PATIO_CHAIR,
 PATIO_LISTING,
 BONDHOLMEN_LOVESEAT,
 SPOOL202,
 FLOWS,
 SECTIONAL_LISTING,TUFTED_LISTING,SOFA_LISTING,CARAMEL_LISTING,EXECUTIVE_LISTING,BENTWOOD_LISTING,
 CLUB_LISTING,CANE_LISTING,WINGBACK_LISTING,CHAIR_LISTING,FLORAL_ARCHIVE_LISTING,
 ...JSON.parse(template.slice(seedStart,seedEnd))
].filter(p=>!['metal-bundle','railings','sample','london','victorian-bundle'].includes(p.id)).map(p=>hiddenIds.has(p.id)?{...p,active:false}:['floral-archive','gold'].includes(p.id)?{...p,price:9}:p)
 .map(p=>shopCollection(p)?{...p,room:productRoom(p)}:p)
 .filter(p=>multiView.ready(p,localCards))
 .map(p=>p.active&&multiView.get(p.id)?{...p,previewViews:multiView.get(p.id).labels}:p);
// Reject incomplete releases in local tests and in CI. Keep the current shop
// available if a new listing is pushed directly without all its public files.
try { multiView.check(); } catch(error) {
 if(require.main!==module || process.argv.includes('--self-test'))throw error;
 console.error(error.message);
}
const independentNotice='<aside style="max-width:78ch;margin:20px auto 0;padding:16px 0 0;border-top:1px solid currentColor;font-size:13px;line-height:1.55;text-align:left"><strong>Independent Design Resources</strong><p style="margin:6px 0">Digital Design Supply independently creates digital models and design resources for visualization, concept development, rendering and drafting.</p><p style="margin:6px 0">We reference products, manufacturers and retailers to help you identify and source physical items. Digital Design Supply is not affiliated with, sponsored by or endorsed by the manufacturers or retailers we reference.</p>All third-party trademarks and other intellectual property belong to their respective owners.</aside>';
function cardPriceNote(p){
 if(p.id===ASH_DINING_SET.id)return 'Each pack includes a 3D model, transparent PNG views and scaled CAD drawings.';
 if(p.id==='ash-tapered-dining-table')return 'Buy once and get the 3D model, transparent views and CAD from the same geometry.';
 if(p.id==='gold')return 'Get all 20 SVG ornaments as individual files and on one sheet.';
 if(p.id==='floral-archive')return 'One purchase includes all 24 wallpapers in both PNG and SVG.';
 if(p.id==='amish-shaker-chair')return 'Get the 3D model, five PNG views and textures in one download.';
 const {groups}=productSpecs(p,'data');
 const formats=includedFormats(groups);
 if(!['SKP','PNG','DXF'].every(f=>formats.includes(f)))return '';
 const transparent=groups.some(([,rows])=>rows.some(([label,detail])=>label==='PNG'&&/transparent/i.test(detail)));
 const views=transparent?'transparent views':'PNG views';
 return p.kind==='bundle'
  ? 'One purchase includes the 3D model, '+views+' and CAD for each piece.'
  : 'Buy once and get the 3D model, '+views+' and CAD from the same geometry.';
}
// Compare the savings shown on the cards in cents, using only pieces sold individually.
function bestValueBundle(listings){
 const prices=new Map(listings.filter(p=>p.active&&p.kind!=='bundle').map(p=>[p.id,Math.round(p.price*100)]));
 let best=null,largestSaving=0;
 for(const p of listings){
  if(!p.active||p.kind!=='bundle'||!p.members.every(id=>prices.has(id)))continue;
  const saving=p.members.reduce((sum,id)=>sum+prices.get(id),0)-Math.round(p.price*100);
  if(saving>largestSaving){best=p;largestSaving=saving}
 }
 return best;
}
const bestBundle=bestValueBundle(storefrontCatalog);
const cardCatalog=storefrontCatalog.map(p=>p.active?{...p,priceNote:cardPriceNote(p),bestValue:p===bestBundle}:p);
function catalogTemplate(catalog){
 const html=template.slice(0,seedStart)+JSON.stringify(catalog).replaceAll('<','\\u003c')+template.slice(seedEnd);
 return html.replace('<button id="adminBtn"',button=>footerLinks+button)
  .replace('</footer>','<div class="shell">'+independentNotice+'</div></footer>');
}
const publicTemplate=catalogTemplate(cardCatalog);
// Keep the full catalog for the bag and direct links, without embedding unused
// image bytes. The active artwork already has its own public preview route.
const furnitureTemplate=catalogTemplate(cardCatalog.map(p=>{
 if(!p.image?.startsWith('data:image/'))return p;
 if(!p.active)return {...p,image:''};
 return p.id==='gold'?{...p,image:'/preview/catalog/gold.webp'}:p;
}));
const promo=require('./promo.cjs');

const seoEscape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Product specs are also used in the server-rendered pages, with the same HTML escaping.
const esc=seoEscape;
const publicListings=storefrontCatalog.filter(p=>p.active&&/^[a-z0-9-]+$/.test(p.id));
const seoById=new Map(publicListings.map(p=>[p.id,p]));
const productPath=p=>'/products/'+p.id;
// Only this separate ZIP is public. Never resolve a customer-supplied product or file ID.
const armchairFile=Object.freeze({file:'id:PVbe0j3d8MEAAAAAAAA_vA',filename:'Caramel_Armchair_Sample_4_Views.zip',size:26870607});
// Preserve the public URL and analytics filename across sample revisions.
const armchairName='Caramel_Armchair_Sample.zip';
const armchairPath='/samples/'+armchairName;
const armchairFigure=`<figure>
  <img width="1800" height="600" loading="lazy" src="/preview/armchair-formats.webp" alt="The same chair as a front elevation from the DXF, an untextured STL mesh and a Blender render with caramel upholstery and walnut-stained wood.">
  <figcaption><span>CAD · DXF<small>Free + full</small></span><span>STL · 3D print<small>Full pack</small></span><span>Blender<small>Full pack</small></span></figcaption>
 </figure>`;
const armchairOffer=`<aside class="armchair-offer" aria-label="Free armchair pack">
 <div class="armchair-copy">
  <strong>${CARAMEL_LISTING.name}</strong>
  <div>Not sure yet? <a id="armchair-download" href="${armchairPath}" download="${armchairName}">Download a free sample pack first.</a></div>
  <div>Free ZIP (26.9 MB) · SketchUp model, three-quarter PNG, four orthographic views on one transparent PNG and a four-view DXF. Includes the Wayfair reference.</div>
  <span role="status"></span>
  <div><a href="${productPath(CARAMEL_LISTING)}">View the full pack · $2.99</a></div>
  <div>Adds Blender, FBX, textured OBJ, STL, 3MF and the four orthographic views as separate PNGs.</div>
 </div>
 ${armchairFigure}
</aside>`;

const listingPath=p=>'/'+shopCollection(p)+'?product='+p.id;
const seoPrice=p=>p.price===0?'Free':'$'+Number(p.price).toFixed(2);
const seoImage=p=>{
 if(p.id===DOCKSTA.id)return previewUrl(p.id,DOCKSTA.image);
 const jpg='/social/'+p.id+'.jpg';
 if(fs.existsSync(path.join(__dirname,'..',jpg)))return previewUrl(p.id,jpg);
 if(Object.hasOwn(BRANDED_PREVIEW,p.id))return '/preview/branded/'+p.id+'.svg?v=dds1';
 if(p.id==='gold')return '/preview/catalog/'+p.id+'.webp';
 return /^\/preview\/[a-z0-9-]+\.(?:jpg|png|webp|svg)$/.test(p.image)?p.image:'';
};
const seoGroups=[
 {path:'/3d-furniture',title:'3D Furniture Models for SketchUp',socialTitle:'3D Furniture Models for SketchUp & Blender',heading:'3D furniture models',description:'Download digital chair, sofa and patio furniture models for SketchUp, Blender and other 3D software. Explore matching images and CAD drawings where included.',intro:'A 3D furniture model is a digital object you can place in a scene to check a layout or render a room. Our furniture assets are designed for scenic designers, interior designers, architectural visualizers and 3D artists. Select a model for its exact available file formats, dimensions and matching views.',filter:p=>p.category==='Furniture'},
 {path:'/set-design-assets',title:'Set Design Assets for Theatre & Film',socialTitle:'Scenic & Set Design Assets for Theatre and Film',heading:'Scenic and set design assets',description:'Browse theatre and film set design assets for ground plans, model boxes and renderings. Compare 3D furniture, lighting and architectural details.',intro:'A set design asset is a digital model, drawing or image used to design a stage set, film environment or immersive space. Explore furniture for blocking and renderings, architectural details for scenic models and decorative patterns for concept boards and scenic artwork. Review each asset’s file formats before purchase.',filter:p=>p.category==='Furniture'||['Architecture','Ornament','Wallpaper','Bundles','Lighting'].includes(p.category)},
 {path:'/landscape-design-assets',title:'Landscape Design Assets & Furniture',socialTitle:'Outdoor Furniture 3D Models & Landscape Design Assets',heading:'Outdoor and landscape design assets',description:'Outdoor patio dining furniture models and architectural details for garden, terrace, courtyard and landscape visualization. Explore SketchUp, Blender, CAD and PNG formats where available.',intro:'A landscape design asset is a digital model or drawing used to plan and visualize an outdoor space. This selection includes patio seating, tables and dining sets for courtyards, terraces and gardens.',filter:p=>p.room==='Outdoor'||p.id==='railings'},
 {path:'/cad-drafting-assets',title:'Furniture CAD Drawings in DXF',socialTitle:'CAD Furniture Drawings & 2D Design Assets',heading:'CAD and drafting assets',description:'Explore furniture packs with DXF CAD views and transparent PNGs for technical drafting, presentation and visualization.',intro:'A CAD drafting asset is a digital drawing you can place in a plan or elevation. These furniture packs include DXF drawings and matching images for presentations. Check the exact views, dimensions and scale on each product page.',filter:p=>p.category==='Furniture'&&includedFormats(productSpecs(p,'data').groups).includes('DXF')}
];
const comparison=require('./furniture-comparison.cjs');
const resources=require('./design-resources.cjs');
const resourceLink='<a class="nav dr-link" href="/resources">Design Resources</a>';
const seoGuides=[...seoGroups,comparison,comparison.warehouse,licence];
const infoPages=[...seoGuides,changelog,...resources.pages];
const compareLink=`<a class="compare-link" href="${comparison.path}" aria-label="${seoEscape(comparison.heading)}">
 <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5h12l-3-3m3 9H2l3 3"/></svg>Compare</a>`;
const homeLink=`<a class="home-link" href="/"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10 12 2l9 8v11h-6v-7H9v7H3Z"/></svg>Home</a>`;
const navigationStyle=`<style>
header a.home-link[href],.modal>a.home-link{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:8px 12px;border-radius:7px;background:var(--teal);color:white;font-size:13px;font-weight:700;text-decoration:none;white-space:nowrap}
header a.home-link[href]:is(:hover,:focus-visible),.modal>a.home-link:is(:hover,:focus-visible){background:var(--ink)}
.modal>a.home-link{position:absolute;top:4px;left:12px;z-index:2}
header .links{flex-wrap:wrap}
@media(max-width:760px){body:not(.seo-page) .nav .links{display:grid;grid-template-columns:repeat(3,1fr);justify-items:center}}
@media(min-width:761px) and (max-width:1020px){
 header .shell.nav{grid-template-columns:minmax(0,1fr) auto auto}
}
@media(min-width:761px) and (max-width:850px){
 header .links a{font-size:12px;padding-inline:7px}
 header .links .compare-link svg{display:none}
}
@media(max-width:420px){
 .links .compare-link svg{display:none}
 body:not(.seo-page) .nav .links a{padding-inline:5px}
}
@media(max-width:359px){
 .links .home-link svg{display:none}
}

header a.compare-link{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:9px 12px;border-radius:7px;color:var(--ink);background:var(--gold);font-size:13px;font-weight:700;text-decoration:none;white-space:nowrap}
header a.compare-link:hover,header a.compare-link:focus-visible{background:#c5e257}
.shop-links{display:flex;align-items:center;gap:10px;flex-shrink:0;flex-wrap:wrap;max-width:100%;justify-content:center}
.shop-links a.nav{display:inline-flex;justify-content:center;align-items:center;min-height:42px}
.hero .workflow-note{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 16px}
.hero .workflow-note a{display:inline-flex;align-items:center;gap:6px;min-height:32px;color:var(--gold);font-size:14px;font-weight:650;text-decoration:underline;text-underline-offset:4px}
.hero .workflow-note a:hover{color:white}
@media(max-width:760px){
 body:not(.seo-page) header .shell.nav{row-gap:3px}
 body:not(.seo-page) .nav .links a.home-link{min-width:44px;min-height:44px}
 .hero .workflow-note a{min-height:42px;font-size:13px}
}
@media(max-width:640px){
 header:has(.shop-links){flex-direction:column;gap:10px;padding-block:12px}
 header:has(.shop-links) .brand img{width:190px}
 .shop-links{width:100%;max-width:360px}
 .shop-links a{flex:1 0 auto}
}
@media(max-width:399px){
 header .shop-links{gap:5px}
 header .shop-links a{font-size:12px;padding-inline:7px}
 .shop-links .compare-link svg{display:none}
}
</style>`;
function shopNavigation(link,showCompare){
 if(!link&&!showCompare)return homeLink;
 return '<nav class="shop-links" aria-label="Shop">'+homeLink+link+resourceLink+(showCompare?compareLink:'')+'</nav>';
}
const seoJson=value=>'<script type="application/ld+json">'+JSON.stringify(value).replace(/</g,'\\u003c')+'</script>';
const studioProfiles={
 Instagram:'https://www.instagram.com/digitaldesignsupply/',
 Pinterest:'https://www.pinterest.com/stagefolddigitalassets/',
 X:'https://x.com/digidessupply'
};
const studioLink=label=>`<a href="${seoEscape(studioProfiles[label])}" rel="me">${label}</a>`;
const studioNote=`<div class="studio-note" id="studio">
 <h3>Inside the Digital Design Supply studio</h3>
 <p>We model furniture, light fixtures and architectural details in SketchUp. We study reference photos for details like the curve of a chair back and use published dimensions to set the scale. For our Chesterfield armchair, the same model gives us the transparent PNG for a mood board and the scaled CAD drawing for a ground plan.</p>
 <div class="studio-profiles" role="group" aria-label="Studio profiles">${Object.keys(studioProfiles).map(studioLink).join('')}</div>
</div>`;
const organization={
 '@context':'https://schema.org','@type':'Organization','@id':storeDomain+'/#organization',
 name:'Digital Design Supply',url:storeDomain+'/',logo:storeDomain+'/dds-logo.svg',
 description:'Digital Design Supply sells downloadable 3D models, transparent PNG views and scaled CAD drawings for theatre, film, interiors and landscape visualization.',
 sameAs:Object.values(studioProfiles)
};
// The seven-day limit applies to download links. Publish the storewide guarantee by URL.
const returnPolicy={
 '@type':'MerchantReturnPolicy','@id':storeDomain+licence.path+'#refunds',
 merchantReturnLink:storeDomain+licence.path
};
const website={'@context':'https://schema.org','@type':'WebSite',name:organization.name,url:organization.url};
// Keep the text in the page and the FAQPage answers identical. Only the HTML adds links.
const homeFaq=[
 ['What formats are included?',
  `Formats vary by pack. Each product card lists the files you’ll get. For example, the ${CHESTNUT_ARMCHAIR.name} includes SketchUp (SKP) and Blender (BLEND) models, FBX, OBJ and GLB files, seven transparent PNG views and a scaled DXF with six views.`,
  CHESTNUT_ARMCHAIR.name,productPath(CHESTNUT_ARMCHAIR)],
 ['Can I use a pack in a client project?',
  'Yes. You can use a pack in paid design work and send your client finished plans, elevations, renderings and presentations. Don’t share or resell the ZIP or the files inside it. You can’t use the models or drawings as fabrication plans. We don’t offer multi-user access.'],
 ["What happens if a file won't import?",
  importPromise+' Use the feedback form to tell us which file you tried, what software you used and what went wrong.',
  'feedback form','/feedback'],
 ['How do refunds work?',
  'To request a refund for an import or texture problem, open the feedback form. Describe the problem under “How was your visit?” and add your email and order details under “More details.” Leave out card numbers and private links.',
  'feedback form','/feedback'],
 ['Do you ship physical items?',
  `No. We sell digital downloads only. The private link on your confirmation page and in your email receipt works across devices for ${maxAge/86400} days after checkout. Save a copy before it expires. If the link has expired, use the feedback form for help.`,
  'feedback form','/feedback'],
 ['How do custom requests work?',
  'Use the custom request form to send a reference link or image, specifications, formats, views and your deadline. Each item costs $15–$50 depending on size, detail and turnaround. We’ll email you an exact price and confirm whether we can meet your deadline. There’s no upfront payment. When the files are ready, we’ll email you a link to pay and download them.',
  'custom request form','/custom-request']
];
const homeSchema=seoJson({...website,publisher:{'@id':organization['@id']}})+seoJson(organization)+seoJson({
 '@context':'https://schema.org','@type':'FAQPage',
 mainEntity:homeFaq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))
});
const faqSection=`<section id="faq" class="shell section" aria-labelledby="faq-title">
 <div><h2 id="faq-title">Frequently asked questions</h2>${licenceLink}</div>
 <div>${homeFaq.map(([name,text,label,href])=>{
  const answer=seoEscape(text);
  const linked=href?answer.replace(seoEscape(label),`<a href="${seoEscape(href)}">${seoEscape(label)}</a>`):answer;
  return `<details><summary>${seoEscape(name)}</summary><p>${linked}</p></details>`;
 }).join('\n')}</div>
</section>`;
const faqStyle=`<style>
#faq{display:grid;grid-template-columns:2fr 3fr;gap:clamp(24px,5vw,72px);scroll-margin-top:112px;padding-block:28px 12px}
#faq h2{max-width:14ch}
#faq details{border-top:1px solid var(--line)}
#faq details:last-child{border-bottom:1px solid var(--line)}
#faq summary{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:17px 5px;cursor:pointer;list-style:none;font-size:clamp(16px,1.3vw,19px);font-weight:650;line-height:1.35}
#faq summary::-webkit-details-marker{display:none}
#faq summary::after{content:"";flex:none;width:8px;height:8px;margin-right:4px;border:solid var(--teal);border-width:0 2px 2px 0;transform:translateY(-2px) rotate(45deg)}
#faq details[open] summary::after{transform:translateY(2px) rotate(225deg)}
#faq summary:hover{color:var(--teal);background:var(--surface)}
#faq summary:focus-visible{outline:3px solid var(--teal);outline-offset:-3px}
#faq p{max-width:68ch;margin:0 5px 20px;line-height:1.65;color:#425149}
#faq p a{color:var(--teal);text-decoration:underline;text-underline-offset:3px;font-weight:600}
@media(max-width:760px){#faq{grid-template-columns:1fr;gap:12px}#faq h2{max-width:none}}
</style>`;

// Use the same file rows as the listing. Bundles group extensions together,
// and some OBJ rows list the accompanying MTL file in the detail column.
function includedFormats(groups){
 const formats=new Set();
 for(const [,rows] of groups){
  for(const [label,detail] of rows){
   if(label==='Originals'||label==='Previews')continue;
   for(const format of label.split(/\s*[,+]\s*/))formats.add(format==='Vector'?'Vector files':format);
   if(label==='OBJ'&&/\bMTL\b/.test(detail))formats.add('MTL');
  }
 }
 return [...formats];
}
// These are the views in the downloads, not the angles on the preview sheets.
// Keep the saved SKP version separate from the versions used for import checks.
const downloadDetails = (() => {
 const four = 'Front, back, right side and plan';
 const six = 'Front, back, left, right, plan and bottom';
 const angle = ['PNG only','Three-quarter view'];
 const elevations = [['DXF + PNG',six],angle];
 const fourPlusAngle = [['DXF + PNG',four],angle];
 const iso = [['DXF + PNG',six+' plus an isometric view']];
 const sixPlusIso = [['DXF + PNG',six],['PNG only','Isometric view']];
 const sizes = which => [['DXF + PNG',six+' for '+which+' sizes'],['DXF only','Isometric view per size'],['PNG only','Three-quarter view per size']];
 const model = (skp,views,texture='') => ({skp,views,texture});
 return {
  'chestnut-chesterfield-armchair':model(2025,elevations),
  'chestnut-chesterfield-loveseat':model(2025,elevations),
  'chestnut-chesterfield-sofa':model(2025,elevations),
  'chestnut-chesterfield-set':model(2025,[['DXF + PNG',six+' for each piece'],['PNG only','Three-quarter view per piece']]),
  'blue-velvet-chaise':model(2025,elevations),
  'beige-ash-pendant-lamp':model(2017,[['DWG + DXF + PNG',six+' for both drops'],['PNG only','Three-quarter view of each drop']],'JPG and PNG'),
  'textured-black-gooseneck-wall-sconce':model(2017,[['DWG + DXF + PNG',six],['PNG only','Lit and unlit three-quarter views']]),
  'matte-white-outdoor-lantern-wall-sconce':model(2017,[['DWG + DXF + PNG',six],['PNG only','Lit and unlit three-quarter views']]),
  'black-bell-shade-wall-sconce':model(2017,[['DWG + DXF + PNG',six],['PNG only','Lit and unlit three-quarter views']]),
  'bronze-mission-outdoor-wall-sconce':model(2017,[['DWG + DXF + PNG',six],['PNG only','Lit and unlit three-quarter views']]),
  'fluted-off-white-ceramic-pendant-lamp':model(2017,[['DWG + DXF + PNG',six+' and shade elevation'],['CAD only','Shade plan and canopy elevation'],['PNG only','Full and close-up perspectives']],'JPG'),
  'stockholm-2025-pendant-lamp':model(2017,[['DXF + PNG',six+' for both drops'],['PNG only','Three-quarter view of each drop']]),
  'lauters-floor-lamp':model(2017,[['DXF + PNG',six+' for both heights'],['PNG only','Three-quarter view of each height']],'JPG and PNG'),
  'forsa-work-lamp':model(2017,[['DXF + PNG',six+' for both poses'],['PNG only','Three-quarter view of each pose']]),
  'gullsudare-pendant-shade':model(2025,elevations,'JPG'),
  'gray-beige-round-arm-sofa':model(2017,[['DWG + DXF + PNG',six],angle],'PNG'),
  'low-arm-sectional-with-chaise':model(2025,elevations,'JPG'),
  'acanthus-leaf-corbel':model(2025,[['DWG + DXF + PNG',six],angle]),
  'double-scroll-corbel':model(2025,elevations),
  'oval-scroll-cartouche':model(2025,elevations),
  'carved-scroll-pilaster-capital':model(2025,elevations),
  'corinthian-leaf-capital':model(2025,elevations),
  'flat-cap-oak-newel-post':model(2025,elevations,'JPG'),
  'barley-twist-oak-newel-post':model(2025,elevations,'JPG'),
  'red-oak-box-newel-post':model(2025,elevations,'JPG'),
  'ball-top-newel-post':model(2025,elevations,'JPG'),
  'diamond-back-eucalyptus-outdoor-armchair':model(2017,[['DWG + DXF + PNG',six],angle],'JPG'),
  'round-slatted-eucalyptus-outdoor-dining-table':model(2017,[['DWG + DXF + PNG',six],angle],'JPG'),
  'rectangular-slatted-eucalyptus-outdoor-dining-table':model(2017,[['DWG + DXF + PNG',six],angle],'JPG'),
  'upholstered-ash-dining-chair':model(2017,[['DWG + DXF + PNG',six],angle],'JPG'),
  'caramel-boucle-club-chair':model(2017,[['DWG + DXF + PNG',six]],'PNG'),
  'green-swivel-barrel-chair':model(2017,[['DWG + DXF + PNG',six]],'PNG'),
  'black-high-back-swivel-chair':model(2017,[['DWG + DXF + PNG',six]],'PNG'),
  'black-mesh-office-chair':model(2017,[['DWG + DXF + PNG',six]],'PNG'),
  'curved-back-ash-dining-chair':model(2017,[['DWG + DXF + PNG',six],angle],'JPG'),
  'woven-rattan-outdoor-armchair':model(2017,[['DWG + DXF + PNG',six],angle]),
  'slatted-acacia-outdoor-reclining-chair':model(2017,[['DWG + DXF + PNG',six],angle],'JPG'),
  'spool-201-outdoor-lounge-chair':model(2025,iso),
  'diamond-back-eucalyptus-outdoor-loveseat':model(2017,[['DWG + DXF + PNG',six],angle],'JPG'),
  'spool-202-outdoor-sofa':model(2025,iso),
  'ash-dining-set':{views:[['All four','BLEND, FBX, OBJ + MTL, GLB, DXF and transparent PNG views'],['Both chairs and 200 cm table','Native SKP and DWG'],['140 cm table','DAE and RB for SketchUp, DXF for CAD, no native SKP or DWG'],['TXT','Guide in each pack']]},
  'eucalyptus-outdoor-dining-seating-set':model(2017,[['DWG + DXF + PNG',six+' for each piece'],['PNG only','Three-quarter view of each piece']],'JPG'),
  'spool-201-202-outdoor-set':model(2025,[['DXF + PNG',six+' plus an isometric view of each piece']]),
  'flows-3-seater-outdoor-sofa':model(2017,iso),
  'carver-round-nero-dining-table':model(2017,sixPlusIso,'JPG'),
  'carver-round-teak-dining-table':model(2017,sixPlusIso,'JPG'),
  'wave-front-walnut-credenza-71':model(2017,[['DWG + DXF + PNG',six+' plus a front view with doors and drawers hidden']],'JPG'),
  'double-sided-walnut-bookcase-68':model(2017,[['DWG + DXF + PNG',six+' plus a front view with doors hidden']],'JPG'),
  'black-steel-and-pine-storage-bundle':model(2017,[['DWG + DXF + PNG',six+' per pack']],'JPG'),
  'black-steel-and-pine-bookcase':model(2017,[['DWG + DXF + PNG',six]],'JPG'),
  'cream-chaise-sectional-and-ottoman':model(2017,[['DWG + DXF + PNG',six]]),
  'honey-acacia-media-console':model(2017,[['DWG + DXF + PNG',six]],'JPG'),
  'black-steel-and-pine-media-console':model(2017,[['DWG + DXF + PNG',six]],'JPG'),
  'black-steel-and-pine-tv-console-with-shelving':model(2017,[['DWG + DXF + PNG',six]],'JPG'),
  'narrow-black-steel-and-pine-bookcase':model(2017,[['DWG + DXF + PNG',six]],'JPG'),
  'cement-track-arm-loveseat-62':model(2017,[['DWG + DXF + PNG',six],angle],'JPG'),
  'cement-track-arm-apartment-sofa-73':model(2017,[['DWG + DXF + PNG',six],angle],'JPG'),
  'cement-track-arm-sofa-83':model(2017,[['DWG + DXF + PNG',six],angle],'JPG'),
  'cement-track-arm-sofa-93':model(2017,[['DWG + DXF + PNG',six],angle],'JPG'),
  'cement-track-arm-grande-sofa-105':model(2017,[['DWG + DXF + PNG',six],angle],'JPG'),
  'cement-track-arm-sofa-bundle':model(2017,[['DWG + DXF + PNG',six+' for each size'],['PNG only','Three-quarter view of each size']],'JPG'),
  'stepped-arch-pine-console-72':model(2017,[['DWG + DXF + PNG',six]],'JPG'),
  'white-stained-pine-bedside-table':model(2017,[['DWG + DXF + PNG',six]],'JPG and PNG'),
  'white-oval-mirror-dressing-table':model(2017,[['DWG + DXF + PNG',six]],'JPG and PNG'),
  'curved-panel-oak-console-82':model(2017,[['DWG + DXF + PNG',six]],'JPG'),
  'carved-mango-wood-media-console-82':model(2017,[['DWG + DXF + PNG',six+' plus a front view with doors hidden']],'JPG'),
  'ash-tapered-dining-table-200cm':model(2017,[['DWG + DXF + PNG',six],angle],'JPG'),
  'ash-tapered-dining-table':{views:[['3D','BLEND, FBX, OBJ + MTL, GLB, DAE, RB'],['DXF + PNG','Front, back, left, right and plan at 1:1 CAD scale'],['PNG only','Three-quarter view and texture images'],['TXT','Readme; native SKP and DWG not included']]},
  'round-pedestal-dining-table-black':model(2017,[['DWG + DXF + PNG',six],angle]),
  'antinomia-dining-table':model(2017,sizes('all three'),'JPG'),
  'corvus-oval-dining-table':model(2017,sizes('both')),
  'lyncohome-walnut-lift-top-coffee-table':model(2017,[['DXF + PNG',six+' plus an isometric view, open and closed']],'JPG'),
  'antique-bronze-patio-chair':model(2025,[['DXF + PNG',six+' plus a three-quarter view']]),
  'antique-bronze-patio-table':model(2025,[['DXF + PNG','Front, plan, bottom and three-quarter']]),
  'antique-bronze-patio-dining-set':model(2025,[
   ['DXF + PNG','Front, plan and three-quarter views of the chair, table and full set'],
   ['Chair and set','Back and both sides'],['Chair and table','Bottom view']
  ]),
  'staggered-grid-bookcase':model(2025,elevations,'JPG'),
  'eight-bay-walnut-bookcase':model(2025,elevations,'JPG'),
  'geometric-half-moon-bookcase-set':model(2025,[['DXF + PNG',six+' for the pair, plus a front view of each unit'],angle]),
  'sunmory-tree-bookcase':model(2017,iso,'JPG'),
  'cherry-slat-bookcase':model(2025,[['DXF + PNG','Front, back, left, right and plan'],['DXF only','Bottom view'],angle],'JPG'),
  'caramel-tufted-mid-century-armchair':model(2025,fourPlusAngle,'JPG'),
  'black-quilted-executive-chair':model(2025,fourPlusAngle,'JPG'),
  'dark-mahogany-bentwood-chair':model(2025,fourPlusAngle),
  'cognac-tufted-mid-century-sofa':model(2025,fourPlusAngle,'JPG'),
  'cognac-leather-rolled-arm-sofa':model(2025,fourPlusAngle),
  'cognac-leather-rolled-arm-club-chair':model(2025,fourPlusAngle),
  'victorian-cane-back-armchair':model(2025,fourPlusAngle),
  'stone-gray-cloud-sectional-with-ottoman':model(2025,[
   ['DXF + PNG',four],['PNG only','Left side and three-quarter, plus front and three-quarter views of the sectional alone and a separate ottoman view']
  ],'JPG'),
  'burgundy-wingback-chair':model(2025,[['DXF',four],['PNG','Front, back, side, three-quarter and tufting detail']]),
  'amish-shaker-chair':model(2026,[['PNG','Front, back, side, three-quarter and woven seat detail']]),
  gold:{views:[['SVG','20 individual ornaments and one sheet of all 20'],['TXT','Readme']]},
  'floral-archive':{views:[['PNG','24 wallpaper panels'],['SVG','Vector and raster-backed repeats'],['JPG','Horizontal repeat previews'],['Also','CSV manifest and TXT guide']]}
 };
})();

function productCardFiles(p){
 const {groups,download}=productSpecs(p,'data');
 const formats=includedFormats(groups);
 const info=downloadDetails[p.id];
 const rows=[];
 if(info?.skp){
  const models=formats.filter(f=>['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE'].includes(f));
  const print=formats.filter(f=>['STL','3MF'].includes(f));
  rows.push(['3D',models.join(', ').replace('SKP','SKP '+info.skp).replace('OBJ, MTL','OBJ + MTL')]);
  if(print.length)rows.push(['3D print',print.join(', ')]);
 }
 if(info)rows.push(...info.views);
 else if(formats.length)rows.push(['Files',formats.join(', ')]);
 if(!rows.length)return '';
 const notes=download?[download.replace(/^ZIP · (.*)$/,'$1 ZIP')]:[];
 if(info?.skp){
  const texture=info.texture||(formats.includes('JPG')?'JPG':'');
  if(texture)notes.push(texture+' textures');
  for(const type of ['RB','JSON'])if(formats.includes(type))notes.push(type);
  notes.push('TXT guide');
 }
 return '<ul class="card-files" aria-label="Included files and views">'+
  rows.map(([label,detail])=>'<li><b>'+esc(label)+'</b> '+esc(detail)+'</li>').join('')+
  (notes.length?'<li class="card-size">'+esc(notes.join(' · '))+'</li>':'')+'</ul>'+licenceLink;
}
const fileCards=Object.fromEntries(publicListings.map(p=>[p.id,productCardFiles(p)]));
function periodNote(collection){
 const detail=collection==='chairs'
  ?'We modeled the Victorian and Shaker chairs from reference photos. Both cards show estimated dimensions.'
  :'We use photos and drawings of real pieces to match period details. Each model card lists its source and dimensions.';
 return '<p id="period-note"><strong>Period labels describe the style.</strong> '+detail+'</p>';
}
const periodStyle=`<style>
.collection-page .filters{flex-wrap:wrap;row-gap:9px}
#period-note{margin:0;font-size:14px;line-height:1.45;text-wrap:pretty}
#period-note strong,.model-source b,.model-source a{color:var(--teal)}
.model-source{font-size:13px;line-height:1.5;margin:0 0 10px;overflow-wrap:anywhere}
.model-source a{text-decoration:underline;text-underline-offset:3px}
</style>`;
// Keep photo estimates and model dimensions distinct from published product sizes.
const modelReferences={
 [CHAIR_LISTING.id]:{source:'Reference photo of the ladder-back chair',estimate:true,size:'18.1″ W × 20.1″ D × 43.1″ H'},
 [CANE_LISTING.id]:{source:'Reference photo and CAD elevations. The model omits the casters.',estimate:true},
 [WINGBACK_LISTING.id]:{source:'Reference photo',estimate:true},
 [BENTWOOD_LISTING.id]:{source:'Reference photo',estimate:true},
 [CLUB_LISTING.id]:{source:'Front photo of the chair',estimate:true},
 [SOFA_LISTING.id]:{source:'Matching rolled-arm club chair model'},
 [TUFTED_LISTING.id]:{source:'Wayfair product drawing'}
};
function modelSource(p){
 // A set has separate documented dimensions and references for each piece.
 if(p.kind==='bundle')return p.members.map(id=>seoById.get(id)).filter(item=>item&&item.kind!=='bundle')
  .map(item=>'<strong>'+esc(item.name)+'</strong>'+modelSource(item)).join('');
 const spec=productSpecs(p,'data'),record=modelReferences[p.id]||{};
 const size=spec.size||record.size;
 if(!size)return '';
 let source=esc(record.source);
 if(spec.reference){
  const host=new URL(spec.reference).hostname.replace(/^www\./,'');
  const store=spec.referenceStore||(host==='wayfair.com'?'Wayfair':host);
  source='<a href="'+esc(spec.reference)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(store+' reference for '+p.name+' (opens in a new tab)')+'">'+esc(store)+' ↗</a>';
 }
 const label=spec.sizeLabel||(record.estimate?'Estimated size':spec.reference?'Listed size':'Model size');
 return '<div class="model-source"><b>'+esc(label)+'</b> '+esc(record.estimate?size.replace(/^Approx\. /,''):size)+
  (source?'<br><b>Source</b> '+source:'')+'</div>';
}
function fileCardsJson(items){
 const cards={...fileCards};
 for(const p of items)cards[p.id]=modelSource(p)+cards[p.id];
 return JSON.stringify(cards).replace(/</g,'\\u003c');
}

// Only the HTML title is length-limited. Keep full headings and social cards.
const titleBrand=' | Digital Design Supply';
const titleLength=value=>Array.from(value).length;
const titleBudget=60-titleLength(titleBrand);
const shortNames=new Map([
 [STORAGE_BUNDLE.name,'Steel and Pine Storage Bundle'],
 [STEEL_PINE_SET.name,'TV Console and Shelving Set'],
 [OVAL_VANITY.name,'White Vanity with Oval Mirror'],
 ['Textured Black Gooseneck Wall Sconce','Black Gooseneck Wall Sconce'],
 ['Matte White Outdoor Lantern Wall Sconce','Matte White Wall Lantern'],
 ['Black Bell Shade Wall Sconce','Bell Shade Wall Sconce'],
 ['Bronze Mission Outdoor Wall Sconce','Bronze Mission Wall Sconce'],
 ['Fluted Off-White Ceramic Pendant Lamp','Fluted Ceramic Pendant Lamp'],
 ['Slatted Acacia Outdoor Reclining Chair','Acacia Outdoor Reclining Chair'],
 ['Eucalyptus Outdoor Dining & Seating Set','Eucalyptus Outdoor Furniture Set'],
 ['Rectangular Slatted Eucalyptus Outdoor Dining Table','Rectangular Outdoor Dining Table'],
 ['Round Slatted Eucalyptus Outdoor Dining Table','Round Eucalyptus Outdoor Table'],
 ['Diamond-Back Eucalyptus Outdoor Armchair','Diamond-Back Outdoor Armchair'],
 ['Diamond-Back Eucalyptus Outdoor Loveseat','Diamond-Back Outdoor Loveseat'],
 ['STOCKHOLM 2025 Glass & Brass Pendant Lamp','STOCKHOLM 2025 Pendant Lamp'],
 ['LAUTERS Ash & White Floor Lamp','LAUTERS Floor Lamp'],
 ['FORSÅ Nickel-Plated Work Lamp','FORSÅ Work Lamp'],
 ['GULLSUDARE Rice Paper Pendant Shade','GULLSUDARE Pendant Shade'],
 ['Chestnut Chesterfield Living Room Set','Chestnut Chesterfield Set'],
 ['Stone Gray Modular Sectional with Ottoman','Stone Gray Sectional with Ottoman'],
 ['Caramel Tufted Mid-Century Armchair','Caramel Mid-Century Armchair'],
 ['Cognac Leather Rolled-Arm Club Chair','Cognac Leather Club Chair']
]);
function productPageTitles(p,warn=console.warn){
 let suffix='';
 if(p.id===CEMENT_SET.id)suffix=' · 5 Sizes';
 else if(p.id===ASH_DINING_SET.id)suffix=' 3D Model Bundle';
 else if(p.id==='gold')suffix=' – SVG Vector Artwork';
 else if(p.category==='Lighting'||p.category==='Furniture'||shopCollection(p)==='decorative-details')suffix=' 3D Model';
 const fallback=' Digital Design Asset';
 const heading=p.name+suffix;
 const original=p.name+(suffix||fallback);
 const name=p.name.replace(/\s+/g,' ').trim();
 let compact=shortNames.get(name)||name;
 if(titleLength(compact)>titleBudget){
  warn('[c_title] '+p.id+' needs a shorter name ('+titleLength(name)+' characters): '+name);
  const limit=titleBudget-(suffix===' 3D Model'?3:0);
  const chars=Array.from(name);
  const prefix=chars.slice(0,limit).join('').trimEnd();
  const words=chars[limit]===' '?prefix:prefix.replace(/\s+\S*$/,'');
  compact=titleLength(words)>=6?words:prefix;
 }
 const listingName=titleLength(name)>titleBudget?compact:name;
 let listingTitle=(titleLength(listingName)<6?listingName+' Download':listingName)+titleBrand;
 const candidates=[original];
 if(suffix===' 3D Model')candidates.push(compact+suffix,'3D '+compact);
 if(p.id==='gold')candidates.push(compact+' – SVG');
 if(p.category==='Wallpaper')candidates.push(compact+' Wallpaper Pack');
 candidates.push(compact);
 const base=candidates.find(s=>titleLength(s)>=6&&titleLength(s)<=titleBudget);
 const title=(base||compact+' Asset')+titleBrand;
 // Keep the product window distinct when the full name fills the page title.
 if(listingTitle===title){
  const label=listingName+' Download';
  listingTitle=label+(titleLength(label)<=titleBudget?titleBrand:' | DDS');
 }
 return {heading,title,listingTitle,socialTitle:original+titleBrand};
}
// Resolve the catalogue once so a new overlong name is flagged once per build.
const productTitles=new Map(publicListings.map(p=>[p.id,productPageTitles(p)]));
function seoDescription(p,{intro,groups}){
 const formats=includedFormats(groups);
 const labels=['SKP','BLEND','DWG','DXF','PNG','SVG','FBX','OBJ','STL','3MF'].filter(f=>formats.includes(f))
  .map(f=>f==='SKP'?'SketchUp (SKP)':f==='BLEND'?'Blender':f);
 const lead='Download '+p.name+' for '+seoPrice(p)+'.';
 while(labels.length){
  const copy=lead+' Includes '+formatList.format(labels)+'.';
  if(copy.length<=160)return copy;
  labels.pop();
 }
 return intro.length<=160?intro:lead;
}
function seoHead(titles,desc,canonical,image='',extra=''){
 const {title,socialTitle}=typeof titles==='string'?{title:titles,socialTitle:titles}:titles;
 const e=seoEscape;
 const brand='/social/dds-store.jpg';
 if(!image || /\.svg(?:\?|$)/.test(image)) image=brand;
 const alt=image===brand?'Digital Design Supply — From first concept to final drawing.':socialTitle;
 extra+='<meta property="og:image:alt" content="'+e(alt)+'"><meta name="twitter:image:alt" content="'+e(alt)+'">';
 if(image===brand)extra+='<meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">';
 return '<title>'+e(title)+'</title><meta name="description" content="'+e(desc)+'"><link rel="canonical" href="'+e(canonical)+'"><meta property="og:type" content="website"><meta property="og:site_name" content="Digital Design Supply"><meta property="og:title" content="'+e(socialTitle)+'"><meta property="og:description" content="'+e(desc)+'"><meta property="og:url" content="'+e(canonical)+'"><meta name="twitter:card" content="'+(image?'summary_large_image':'summary')+'">'+(image?'<meta property="og:image" content="'+e(storeDomain+image)+'"><meta name="twitter:image" content="'+e(storeDomain+image)+'">':'')+extra;
}
// Register collections once for the shop, its routes and both public indexes.
const collectionTitles={
 '':'3D Models, CAD & Set Design Assets'+titleBrand,
 'chairs':'3D Chair Models (SketchUp & Blender)'+titleBrand,
 'sofas':'3D Sofa Models (SketchUp & Blender)'+titleBrand,
 'tables':'3D Table Models (SketchUp & Blender)'+titleBrand,
 'bookcases':'3D Bookcase Models for SketchUp'+titleBrand,
 'cabinets-and-storage':'Cabinets & Storage 3D Models'+titleBrand,
 'light-fixtures':'3D Light Fixtures for SketchUp'+titleBrand,
 'outdoor-furniture':'Outdoor Furniture 3D Models'+titleBrand,
 'decorative-details':'Decorative Details & Ornaments'+titleBrand
};
const sharing=require('./sharing.cjs').createSharing(storefrontCatalog,storeDomain,shopCollection,p=>productSpecs(p,'data').intro,{productTitles,collectionTitles,previewUrl});
const collectionDefinitions={
 'chairs':'The Chairs collection is a library of 3D chair models for dining rooms, offices, living rooms and outdoor spaces.',
 'sofas':'The Sofas collection is a library of 3D sofas, loveseats, sectionals and chaises for interior and outdoor scenes.',
 'tables':'The Tables collection is a library of 3D dining, coffee and patio tables for SketchUp and Blender.',
 'bookcases':'The Bookcases collection is a library of 3D shelving models with matching PNG views and scaled CAD drawings.',
 'cabinets-and-storage':'The Cabinets & Storage collection is a library of 3D storage furniture models, including credenzas and media consoles. Each pack includes scaled CAD drawings and transparent PNG views.',
 'light-fixtures':'The Light Fixtures collection is a library of 3D wall sconces, lamps and pendant shades with matching transparent PNG views and scaled CAD drawings.',
 'outdoor-furniture':'The Outdoor Furniture collection is a library of 3D chairs, sofas, tables and sets for patios, gardens and terraces.',
 'decorative-details':'The Decorative Details collection is a library of 3D architectural details and SVG ornaments, from carved capitals to acanthus flourishes.'
};
const collectionSlugs=['chairs','sofas','tables','bookcases','cabinets-and-storage','light-fixtures','decorative-details','outdoor-furniture'];
const seoCollections=collectionSlugs.map(slug=>({
 path:'/'+slug,heading:slug==='cabinets-and-storage'?'Cabinets & Storage':slug.replaceAll('-', ' ').replace(/\b[a-z]/g,c=>c.toUpperCase()),
 filter:p=>inCollection(p,slug)
}));
// Use the same membership as the unfiltered shop, including outdoor sets.
// Standalone packs are products, and outdoor pieces also belong to their own
// furniture collections, so don't sum these counts into a store-wide total.
const homeGroups=groupShopItems(publicListings.filter(p=>p.kind!=='bundle'),publicListings,'').groups;
function homeHero(){
 const start=Math.min(...publicListings.filter(p=>p.category==='Furniture'&&p.kind!=='bundle'&&p.price>0).map(p=>p.price));
 return `<section class="hero"><div class="shell hero-inner">
  <div class="hero-copy">
   <h1>From first concept <em>to final drawing.</em></h1>
   <p class="tagline">Digital Design Supply is a shop built by a designer for designers. Other sites charge extra for different file formats. Here, one price gets you every format listed for a real item you can send directly to clients.</p>
   <p class="hero-price">Individual furniture packs from <strong>$${start.toFixed(2)}</strong></p>
  </div>
  <!--home-promo-->
  <div class="hero-links">
   <a href="#shop" class="btn">Shop Collections <span aria-hidden="true">↓</span></a>
   <a href="#try-armchair" class="btn outline">Try a Free Sample</a>
   <a href="/custom-request" class="btn outline hero-request">Request a Custom Item <span aria-hidden="true">→</span></a>
  </div>
  ${homeCategories()}
 </div></section>`;
}
function homeSample(){
 return `<section class="section sample-band" id="try-armchair" aria-labelledby="sample-title">
  <aside class="shell home-sample" aria-labelledby="sample-title">
   <div class="sample-intro">
    <span class="study-credit">${seoEscape(CARAMEL_LISTING.name)}</span>
    <h2 id="sample-title">Try Before You Buy</h2>
    <p>Try the SketchUp model, a three-quarter PNG, four orthographic views on one transparent PNG and a four-view DXF. The ZIP includes the Wayfair reference.</p>
    <div class="sample-actions">
     <a class="btn dark" id="armchair-download" href="${armchairPath}" download="${armchairName}">Download free ZIP · 26.9 MB</a>
     <a class="full-pack" href="${productPath(CARAMEL_LISTING)}">View full pack · ${seoPrice(CARAMEL_LISTING)} →</a>
    </div>
    <span role="status"></span>
    <p class="sample-extra">The full pack adds Blender, FBX, textured OBJ, STL, 3MF and separate PNGs for each orthographic view.</p>
   </div>
   ${armchairFigure}
  </aside>
 </section>`;
}
const featuredSection=`<section class="section shell home-featured" hidden id="featured" aria-labelledby="featured-title">
 <h2 id="featured-title">Featured downloads</h2>
 <div id="featured-products" class="grid"></div>
</section>`;
const storefrontPaths=new Set(['/',...seoCollections.flatMap(g=>[g.path,g.path+'/'])]);
// Keep navigation in the first HTML response, independent of the product grid and its filters.
const categoryIcons={
 '/outdoor-furniture':'M16 3V5M2 13Q16 -3 30 13ZM10 13Q16 -3 22 13M16 13V27M6 19H26V22H6ZM9 22L7 28M23 22L25 28M12 28H20',
 '/chairs':'M9 16V7Q9 4 12 4H20Q23 4 23 7V16M9 10H23M13 10V16M19 10V16M7 17H25V21H7ZM10 21L8 28M22 21L24 28',
 '/sofas':'M5 15V11Q5 7 9 7H23Q27 7 27 11V15M16 7V18M8 19V17A3 3 0 0 0 2 17V22Q2 24 4 24H28Q30 24 30 22V17A3 3 0 0 0 24 17V19ZM6 24V27M26 24V27',
 '/tables':'M2 9H30V13H2ZM7 13L5 26H8L10 13M22 13L24 26H27L25 13M10 16H22',
 '/bookcases':'M6 28V4H26V28M6 14H26M6 24H26M10 8V14M13 7V14M17 8L19 14M11 20H17M11 22H17M21 17V24',
 '/cabinets-and-storage':'M3 7H29V23H3ZM3 10H29M16 10V23M12 15V18M20 15V18M6 23V27M26 23V27',
 '/light-fixtures':'M16 3V7M12 10V7H20V10M4 21C4 15 9 10 16 10S28 15 28 21ZM12 21A4 4 0 0 0 20 21M16 27V29M7 25L5 27M25 25L27 27',
 '/decorative-details':'M3 5H29V8H3ZM6 14A2 2 0 0 0 10 14A3 3 0 0 0 4 14A4 4 0 0 0 12 14Q12 10 8 8M26 14A2 2 0 0 1 22 14A3 3 0 0 1 28 14A4 4 0 0 1 20 14Q20 10 24 8M12 13H20M9 18H23V21H9ZM11 21V28M16 21V28M21 21V28'
};
function homeCategories(){
 const links=seoCollections.map(({path,heading})=>{
  const icon=categoryIcons[path]||'M5 16H27M19 8L27 16L19 24';
  return `<a href="${seoEscape(path)}"><svg aria-hidden="true" viewBox="0 0 32 32" width="26" height="26"><path d="${icon}"/></svg>${seoEscape(heading)}</a>`;
 });
 return `<div class="hero-shop">
  <div class="hero-shop-head">
   <h2 id="category-title">Shop by category</h2>
   <div class="hero-more">
    <a href="#bundles">Shop bundles <span aria-hidden="true">→</span></a>
   </div>
  </div>
  <nav class="hero-categories" aria-labelledby="category-title">${links.join('')}</nav>
 </div>`;
}
function seoBrowseLinks(){return '<nav class="seo-browse" aria-label="Browse collections and design applications">'+[...seoCollections,...seoGuides].map(g=>'<a href="'+g.path+'">'+seoEscape(g.heading)+'</a>').join('')+'</nav>'}
// The patio set is a combined scene sold as one download, so it has no bundle members.
function fullSetLinks(item){
 if(!item.active || item.kind==='bundle')return '';
 return publicListings.flatMap(set=>{
  const ids=set.id===PATIO_LISTING.id?[PATIO_CHAIR.id,PATIO_TABLE.id]:set.kind==='bundle'?set.members:[];
  if(!ids.includes(item.id)||set.id===item.id || !PRODUCTS[set.id])return [];
  const parts=ids.map(id=>seoById.get(id));
  const saving=parts.every(p=>p&&PRODUCTS[p.id]) &&
   parts.reduce((sum,p)=>sum+PRODUCTS[p.id].amount,0)>PRODUCTS[set.id].amount;
  const label=saving?'Buy the full set and save':'View the full set';
  return ['<a class="dds-full-set" href="'+seoEscape(listingPath(set))+'" aria-label="'+label+' — '+seoEscape(set.name)+'">'+label+'</a>'];
 }).join('');
}
const setLinkMarkup=Object.fromEntries(publicListings.map(p=>[p.id,fullSetLinks(p)]).filter(([,html])=>html));
const setLinkStyles=`<style>
a.dds-full-set{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;min-height:44px;margin-top:10px;padding:9px 10px;border:1px solid #216253;border-radius:8px;background:#eff7eb;color:#153b35;font:600 14px/1.3 system-ui,sans-serif;text-align:center;text-decoration:none;gap:8px}
a.dds-full-set::after{content:"→";font-size:17px}
a.dds-full-set:hover,a.dds-full-set:focus-visible{background:#153b35;color:white}
a.dds-full-set:focus-visible{outline:3px solid #94ba35;outline-offset:2px}
.sf-preview-panel:has(.dds-full-set) .sf-preview-trigger img{max-height:min(60dvh,max(105px,calc(92dvh - 250px)))}
@media(max-width:760px){.sf-preview-panel .dds-full-set{margin:0 0 18px}.sf-preview-panel:has(.dds-full-set) .sf-preview-trigger img{max-height:min(44dvh,max(100px,calc(94dvh - 245px)))}}
</style>`;
const seoStyles=setLinkStyles+navigationStyle+'<style>.seo-browse{display:flex;gap:8px 18px;flex-wrap:wrap;margin:14px 0}.seo-browse a{font-size:13px;font-weight:650;color:var(--teal);text-decoration:underline;text-underline-offset:3px}.seo-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;padding:0;list-style:none}.seo-grid>li{position:relative;background:#fff;border:1px solid var(--line);border-radius:10px;overflow:hidden}.seo-grid>li:hover{border-color:var(--teal)}.seo-grid .item-link{display:block;text-decoration:none;color:var(--ink)}.seo-grid .item-link:after{content:"";position:absolute;inset:0}.seo-grid .item-link:hover{text-decoration:underline}.seo-grid .item-link:focus-visible:after{outline:3px solid #739b37;outline-offset:-4px}.seo-grid .licence-link{position:relative;z-index:1;margin:0 12px 4px}.seo-grid img{display:block;width:100%;aspect-ratio:1.5;object-fit:contain;background:#f3eee7}.seo-grid div{padding:12px;line-height:1.4}.seo-grid strong{display:block}.seo-grid small{color:var(--muted)}.seo-detail{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;align-items:start}.seo-detail img{width:100%;height:auto;max-height:550px;object-fit:contain;background:#f3eee7;border-radius:10px}.seo-detail h1{margin:8px 0 16px}.seo-page main>nav[aria-label="Breadcrumb"],.seo-detail .muted{margin:12px 0 20px}.seo-detail .price{font-size:24px;font-weight:800;margin:8px 0}.seo-detail .btn{display:block;text-align:center}.seo-directory{padding-block:20px;border-top:1px solid var(--line)}.seo-directory summary{cursor:pointer;font-weight:700;color:var(--teal);padding:9px 0}.seo-directory ul{columns:2;list-style:none;padding:0;margin:9px 0}.seo-directory li{break-inside:avoid;padding:4px 0}.seo-directory li a{color:var(--teal);text-decoration:underline;text-underline-offset:3px}.seo-page main{max-width:1180px}.seo-page .panel{padding:clamp(18px,4vw,38px)}.seo-page .file-specs .spec-facts{background:#f7f7f2}@media(max-width:740px){.seo-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.seo-detail{grid-template-columns:1fr;gap:17px}.seo-directory ul{columns:1}}@media(max-width:360px){.seo-grid{grid-template-columns:1fr}}</style>';
function seoDirectory(collection){
 const items=collection?publicListings.filter(p=>inCollection(p,collection)):publicListings;
 return '<section class="shell seo-directory" aria-label="Find digital assets"><h2 style="font-size:22px">Find assets for your project</h2>'+seoBrowseLinks()+'<details><summary>Browse individual '+(collection==='cabinets-and-storage'?'storage pieces':collection.replaceAll('-', ' ')||'design assets')+'</summary><ul>'+items.map(p=>'<li><a href="'+productPath(p)+'">'+seoEscape(p.name)+'</a></li>').join('')+'</ul></details></section>';
}
function seoCards(items){
 return '<ul class="seo-grid">'+items.map(p=>{const img=seoImage(p);return '<li><a class="item-link" href="'+productPath(p)+'">'+(img?'<img loading="lazy" width="600" height="400" src="'+seoEscape(img)+'" alt="'+seoEscape(p.name+' digital asset preview')+'">':'')+'<div><strong>'+seoEscape(p.name)+'</strong><small>'+seoEscape(p.category)+' · '+seoPrice(p)+'</small></div></a>'+fileCards[p.id]+'</li>'}).join('')+'</ul>';
}
function seoPage(title,desc,route,body,structured,image='',pageCss=''){
 const head=seoHead(title,desc,storeDomain+route,image,[].concat(structured).map(seoJson).join(''));
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/dds-mark.svg"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">'+head+'<style>'+brandCss+pageCss+'</style>'+specStyle+seoStyles+'</head><body class="seo-page"><div class="topline">Digital design assets created by designers, for designers.</div><header><a class="brand" href="/" aria-label="Digital Design Supply home"><img src="/dds-logo.svg" width="588" height="112" alt="Digital Design Supply"></a>'+shopNavigation('<a class="nav" href="/#shop">Shop collections</a>',route!==comparison.path)+'</header><main>'+body+'</main><footer>Digital Design Supply · Digital downloads, not physical products<br>'+footerLinks+independentNotice+'</footer>'+analyticsNotice+'<script src="/analytics-page.js" defer></script></body></html>';
}
// Show new entries as soon as this build is served. The publisher saves the
// same date in Git only after the public storefront serves this revision.
const {addReleases,releaseDay}=require('./catalogue-dates.cjs');
const catalogue={packs:publicListings.map(p=>p.id),collections:seoCollections.map(g=>g.path)};
const catalogueDay=releaseDay();
const catalogueReleases=addReleases(require('./catalogue-releases.json'),catalogue,catalogueDay);
module.exports={catalogue};
const releaseDate=new Intl.DateTimeFormat('en-US',{dateStyle:'long',timeZone:'UTC'});
function changelogPage(){
 const description='See when new furniture packs, decorative details and collections were added to Digital Design Supply. Open a listing to check the files included.';
 const row=(path,name,type)=>`<li><a href="${path}"><span>${seoEscape(name)}</span><small>${type}</small></a></li>`;
 const days=Object.keys(catalogueReleases).sort().reverse().map(date=>{
  const {collections=[],packs=[]}=catalogueReleases[date];
  const rows=[];
  for(const path of collections){
   const collection=seoCollections.find(g=>g.path===path);
   if(collection)rows.push(row(path,collection.heading,'Collection'));
  }
  for(const id of packs){
   const p=seoById.get(id);
   if(p)rows.push(row(productPath(p),p.name,p.kind==='bundle'?'Bundle':'Pack'));
  }
  if(!rows.length)return '';
  return `<section>
   <h2><time datetime="${date}">${releaseDate.format(new Date(date))}</time></h2>
   <ul>${rows.join('')}</ul>
  </section>`;
 }).join('');
 const body=`<article class="panel changelog">
  <h1>${changelog.heading}</h1>
  <p>The Digital Design Supply changelog is a record of when each pack, bundle or collection first appeared in the shop. Open a pack to see which files it includes.</p>
  ${days}
 </article>`;
 const css=`
  .changelog{max-width:940px;margin:auto}
  .changelog h1{margin-top:0}
  .changelog p{max-width:64ch;font-size:16px}
  .changelog section{display:grid;grid-template-columns:12rem minmax(0,1fr);gap:24px;border-top:1px solid var(--line);padding:14px 0}
  .changelog section:last-child{padding-bottom:0}
  .changelog h2{margin:0;padding:10px 0;font-size:19px;line-height:1.25;letter-spacing:-.025em}
  .changelog ul{list-style:none;margin:0;padding:0}
  .changelog li+li{border-top:1px solid #edf0eb}
  .changelog a{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:44px;padding:10px 0;line-height:1.4;text-decoration:none}
  .changelog a span{text-decoration:underline;text-underline-offset:3px;font-weight:650;overflow-wrap:anywhere}
  .changelog a:is(:hover,:focus-visible) span{text-decoration-thickness:2px}
  .changelog small{font-size:13px;color:#53635a}
  @media(max-width:700px){.changelog section{display:block}.changelog h2{padding:4px 0 8px}}`;
 return seoPage(changelog.heading+' | Digital Design Supply',description,changelog.path,body,[],'',css);
}

function licencePage(){
 const description='How to use Digital Design Supply files in personal, client and studio projects, download them again or ask for a fix or refund.';
 const body=`<article class="panel terms">
  <h1>${licence.heading}</h1>
  <section>
   <h2>What your licence covers</h2>
   <dl>
    <div><dt>Personal projects</dt><dd>Use the files in your own models, mood boards, renderings and drawings.</dd></div>
    <div><dt>Client projects</dt><dd>Use the assets in paid design work. You can send clients finished plans, elevations, renderings and presentations.</dd></div>
    <div><dt>Studio work</dt><dd>Use the files on studio projects and share the finished work with your team. We don’t currently offer multi-user access.</dd></div>
   </dl>
   <p>Don’t resell or redistribute the ZIP or any files inside it. Don’t use the models or drawings as fabrication plans.</p>
  </section>
  <section>
   <h2 id="refunds">Refunds and re-downloads</h2>
   <p><strong>${importPromise}</strong></p>
   <p>Each purchase is tied to the email address used at checkout. Anyone with access to that inbox can download the files using the private link in the receipt.</p>
   <p>The link also appears on your confirmation page. It works across devices for <strong>${maxAge/86400} days after checkout</strong>. Save a copy before it expires.</p>
   <p>For a fix, a refund or help with an expired link, <a href="/feedback">use our feedback form</a>. Describe the problem under “How was your visit?” Add your email and order details under “More details.” Leave out card numbers and private links.</p>
  </section>
  <section>
   <h2>Your data</h2>
   <p>Stripe handles payments. We use your email for delivery and support, and analytics cookies to count visits and purchases.</p>
  </section>
 </article>`;
 const css=`
  .terms{max-width:840px;margin:auto;font-size:16px;line-height:1.55}
  .terms h1{margin-top:0}
  .terms h2{font-size:clamp(20px,3vw,24px);line-height:1.25;margin:0 0 14px;color:var(--teal)}
  .terms section{padding-top:22px;border-top:1px solid var(--line)}
  .terms section+section{margin-top:22px}
  .terms dl,.terms dd,.terms p{margin:0}
  .terms dl>div{display:grid;grid-template-columns:10em minmax(0,1fr);gap:12px}
  .terms dl>div+div,.terms p+p,.terms dl+p{margin-top:12px}
  .terms dt,.terms a{font-weight:650}
  .terms a{text-underline-offset:3px}
  @media(max-width:600px){.terms{font-size:15px}.terms dl>div{display:block}.terms dt{margin-bottom:2px}}`;
 const merchant={...organization,hasMerchantReturnPolicy:returnPolicy};
 return seoPage(licence.heading+' | Digital Design Supply',description,licence.path,body,[merchant],'',css);
}

function seoComparisonPage(guide=comparison){
 const chair=seoById.get(CHESTNUT_ARMCHAIR.id);
 const {groups,previews}=productSpecs(chair,'data');
 const {body,schema=[]}=guide.render({
  chair,chairPath:productPath(chair),price:seoPrice(chair),setPrice:seoPrice(seoById.get(CHESTNUT_SET.id)),
  previews,formats:includedFormats(groups),skp:downloadDetails[chair.id].skp,escape:seoEscape
 });
 return seoPage(guide.title,guide.description,guide.path,body,schema,seoImage(chair),comparison.css);
}
function designAdvice(route){
 const tips={
  '/3d-furniture':['Choosing a model for SketchUp or Blender','Start with the footprint. Compare the full width of a <a href="/sofas">sofa</a> with the wall length, then check the arm height against nearby windows. Look for SKP for SketchUp or BLEND for Blender in the file list.'],
  '/set-design-assets':['Checking stage sightlines with furniture','Place the <a href="/chairs">chairs</a> in the ground plan twice, tucked in and pulled out. Trace the actor’s cross behind them, then check the view from the extreme audience seats in 3D. A chair back can hide a seated actor even when the plan looks clear.'],
  '/landscape-design-assets':['Comparing patio layouts','Try a round and a rectangular <a href="/tables">dining table</a> in the same space. Draw the door swing and leave the chairs pulled out to see which arrangement keeps a path to the garden. Compare matching <a href="/outdoor-furniture">outdoor seating and dining sets</a>.'],
  '/cad-drafting-assets':['Using furniture CAD drawings in plan and elevation','Check the drawing units after importing a DXF. Measure a known dimension such as the width of a <a href="/bookcases">bookcase</a> before copying it into your ground plan. Use the front elevation to check shelf heights and the transparent PNG for presentation artwork.']
 };
 const tip=tips[route];
 return tip?'<aside style="max-width:75ch;margin:1.3rem 0"><h2 style="font-size:1.25rem">'+tip[0]+'</h2><p style="margin-top:.5rem">'+tip[1]+'</p></aside>':'';
}
function relatedListings(p,category){
 const peers=publicListings.filter(category.filter);
 const index=peers.findIndex(item=>item.id===p.id);
 if(index<0)return peers.slice(0,6);
 return peers.slice(index+1).concat(peers.slice(0,index)).slice(0,6);
}
function seoCategoryPage(group){
 const items=publicListings.filter(group.filter);
 const breadcrumbs={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:storeDomain+'/'},{'@type':'ListItem',position:2,name:group.heading,item:storeDomain+group.path}]};
 const titles={title:group.title+titleBrand,socialTitle:(group.socialTitle||group.title)+titleBrand};
 return seoPage(titles,group.description,group.path,'<section class="panel"><h1>'+seoEscape(group.heading)+'</h1><p>'+seoEscape(group.intro)+'</p>'+designAdvice(group.path)+seoCards(items)+'<h2>Browse other design assets</h2>'+seoBrowseLinks()+'</section>',breadcrumbs);
}
const formatList=new Intl.ListFormat('en-US');
function productSchema(p,canCheckout,{intro,groups}=productSpecs(p,'data'),image=seoImage(p)){
 const formats=includedFormats(groups);
 const url=storeDomain+productPath(p);
 const product={
  '@context':'https://schema.org','@type':'Product',name:p.name,
  description:formats.length?intro+' File formats include '+formatList.format(formats)+'.':intro,
  sku:p.id,category:p.category,brand:{'@type':'Brand',name:organization.name},url,
  additionalProperty:formats.map(value=>({'@type':'PropertyValue',name:'Included format',value})),
  offers:{'@type':'Offer',url,price:Number(p.price),priceCurrency:'USD',
   availability:'https://schema.org/'+(canCheckout?'InStock':'OutOfStock'),
   hasMerchantReturnPolicy:{'@id':returnPolicy['@id']},
   availableDeliveryMethod:'http://purl.org/goodrelations/v1#DeliveryModeDirectDownload',
   seller:{'@type':'Organization','@id':organization['@id'],name:organization.name}}
 };
 if(image)product.image=[storeDomain+image];
 return product;
}
function resourcePage(page){
 return resources.render(page,storeDomain,seoPage,id=>{
  const p=seoById.get(id);
  if(!p)return null;
  // Use the shop's multi-view sheet at popup size, with the public page image as fallback.
  const sheet=tileVariants.get(id)?.find(v=>v.width===672);
  return {
   name:seoEscape(p.name),price:seoPrice(p),listing:seoEscape(listingPath(p)),
   image:seoEscape(sheet?.src||seoImage(p)),alt:seoEscape(sheet?previewAlt(p):p.name+' digital design asset preview'),
   specs:productSpecs(p),sets:fullSetLinks(p)
  };
 });
}
function seoProductPage(p,canCheckout){
 const category=seoCollections.find(g=>g.filter(p))||seoGroups.find(g=>g.path===(p.room==='Outdoor'?'/landscape-design-assets':p.category==='Furniture'?'/3d-furniture':'/set-design-assets'));
 const specs=productSpecs(p,'data');
 const titles=productTitles.get(p.id),{heading}=titles;
 const image=seoImage(p),route=productPath(p),description=seoDescription(p,specs);
 const product=productSchema(p,canCheckout,specs,image);
 const breadcrumb={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:storeDomain+'/'},{'@type':'ListItem',position:2,name:category.heading,item:storeDomain+category.path},{'@type':'ListItem',position:3,name:p.name,item:storeDomain+route}]};
 const related=relatedListings(p,category);
 const body='<nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="'+category.path+'">'+seoEscape(category.heading)+'</a></nav><section class="panel seo-detail"><div>'+(image?'<img src="'+seoEscape(image)+'" alt="'+seoEscape(p.name+' digital design asset preview')+'">':'')+'<div class="price">'+seoPrice(p)+'</div><a class="btn" href="'+seoEscape(listingPath(p))+'">View listing &amp; add to bag</a>'+fullSetLinks(p)+'<div class="muted">Digital download only. '+(canCheckout?'Secure checkout on the storefront.':'Checkout is temporarily unavailable.')+'</div></div><div><div class="eyebrow">'+seoEscape(p.era+' / '+p.category)+'</div><h1>'+seoEscape(heading)+'</h1>'+productSpecs(p,'page')+([STORAGE_BUNDLE.id,EUCALYPTUS_SET.id,ASH_DINING_SET.id,CEMENT_SET.id].includes(p.id)?modelSource(p):'')+'</div></section><section><h2>More '+seoEscape(category.heading.toLowerCase())+'</h2>'+seoCards(related)+seoBrowseLinks()+'</section>';
 return seoPage(titles,description,route,body,[product,breadcrumb],image);
}
// Include ungrouped downloads as well as bundles. Retired IDs stay out of
// both files even when their old orders or release dates still exist.
const listingPages=publicListings.map(p=>({path:productPath(p),heading:p.name,kind:p.kind}));
function llmsText(){
 const label=name=>name.replace(/\s+/g,' ').trim().replace(/[\\[\]]/g,'\\$&');
 const link=page=>`- [${label(page.heading)}](${storeDomain}${page.path})`;
 const sections=[
  ['Catalogue',[{heading:'Shop all collections',path:'/#shop'},changelog,...seoCollections]],
  ['Design Resources',resources.pages],
  ['Comparisons and licence',[comparison,comparison.warehouse,licence]],
  ['Bundles',listingPages.filter(p=>p.kind==='bundle')],
  ['Packs',listingPages.filter(p=>p.kind!=='bundle')]
 ];
 return `# Digital Design Supply

> 3D furniture models, transparent PNG views and scaled DXF drawings for scenic and interior design. Each listing shows which files are included.

${sections.filter(([,pages])=>pages.length).map(([title,pages])=>'## '+title+'\n\n'+pages.map(link).join('\n')).join('\n\n')}
`;
}
const mobileShopStyle=fs.readFileSync(path.join(__dirname,'mobile-shop.css'),'utf8');
const layoutCache=new Map();
const sitemap=require('./sitemap.cjs');
// Exclude navigation, recommendations, scripts and checkout state. The listing
// cards on the home and collection pages are rendered client-side, so include
// their own records too, never the whole embedded shopping bag catalogue.
const openingParagraphs=new Map();
function sitemapVersions(){
 const versions={};
 function add(route,html,cards,subject){
  // Reuse the actual rendered HTML at startup. Service and policy pages
  // lead with instructions rather than catalogue definitions.
  if(route!=='/custom-request'&&route!==licence.path){
   openingParagraphs.set(route,definitions.readOpening(route,html,seoEscape(subject)));
  }
  const title=html.match(/<title>[^<]*<\/title>/)?.[0];
  const description=html.match(/<meta name="description"[^>]*>/)?.[0];
  const structured=html.match(/<script type="application\/ld\+json">.*?<\/script>/gs);
  const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1]??html;
  const content=main.split('<section><h2>More ')[0]
   .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>|<nav\b[^>]*>[\s\S]*?<\/nav>/gi,'')
   .replace(/\s+/g,' ').trim();
  versions[route]=hash(JSON.stringify([title,description,structured,content,cards]));
 }
 function shopCards(group){
  return cardCatalog.filter(p=>p.active&&(!group||group.filter(p)))
   .map(p=>[p.id,p.name,p.price,p.desc,p.era,p.material,p.category,p.room,p.priceNote,p.bestValue,
    p.image,fileCards[p.id],group?modelSource(p):'',fullSetLinks(p)]);
 }
 add('/',storefront('',null,true),shopCards());
 add('/custom-request',require('./custom.cjs').form);
 for(const g of seoCollections)add(g.path,storefront(g.path.slice(1),null,true),shopCards(g),definitions.collectionSubject(g.heading));
 for(const g of seoGroups)add(g.path,seoCategoryPage(g));
 for(const g of [comparison,comparison.warehouse])add(g.path,seoComparisonPage(g));
 for(const g of resources.pages)add(g.path,resourcePage(g));
 add(licence.path,licencePage());
 add(changelog.path,changelogPage());
 for(const p of publicListings)add(productPath(p),seoProductPage(p,true),null,definitions.productSubject(p));
 return versions;
}
const versions=sitemapVersions();
const {pages:sitemapPages}=sitemap.changes(require('./sitemap-history.json'),versions);
module.exports.versions=versions;
module.exports.openingParagraphs=openingParagraphs;

function seoSitemap(){
 const pages=[...seoCollections,...infoPages,...listingPages];
 const routes=['/','/custom-request',...pages.map(g=>g.path)];
 const entries=routes.map(route=>{
  const date=sitemapPages[route]?.lastmod;
  return '<url><loc>'+seoEscape(storeDomain+route)+'</loc>'+(date?'<lastmod>'+date+'</lastmod>':'')+'</url>';
 });
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+entries.join('')+'</urlset>';
}
function seoRobots(){return 'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /checkout/\nAllow: /download$\nDisallow: /download\nDisallow: /recover\nDisallow: /webhooks/\nSitemap: '+storeDomain+'/sitemap.xml\n'}

// The public catalogue is fixed for a given build. Revalidate on every request
// so a newly published URL is available immediately after a deploy.
function catalogueFile(type,body){
 const etag='"'+crypto.createHash('sha256').update(body).digest('hex')+'"';
 return {type,body,etag};
}
const catalogueFiles=new Map([
 [sitemap.keyPath,catalogueFile('text/plain',sitemap.key)],
 ['/sitemap.xml',catalogueFile('application/xml',seoSitemap())],
 ['/llms.txt',catalogueFile('text/plain',llmsText())]
]);

function storefront(collection='',productId=null,canCheckout=enabled()){
 const items=collection?publicListings.filter(p=>inCollection(p,collection)):[];
 const useTiles=tileCollections.has(collection);
 const layoutKey=collection+':'+canCheckout;
 let raw=layoutCache.get(layoutKey);
 if(!raw){
 const title=seoCollections.find(g=>g.path==='/'+collection)?.heading||'';
 const singular=collection==='outdoor-furniture'?'outdoor furniture':collection==='cabinets-and-storage'?'storage furniture':title.toLowerCase().slice(0,-1);
 raw=(useTiles?furnitureTemplate:publicTemplate)
 .replace('<nav class="links" aria-label="Primary">',nav=>nav+homeLink+resourceLink.replace('nav dr-link','dr-link'))
 .replace('<div id="modalContent">',content=>homeLink+content)
 .replace('<a href="#about">About</a>',about=>about+compareLink)
 .replace('<div class="card-actions">',actions=>'${fileCards[p.id]||""}'+actions)
 .replace('</p><span class="price">','</p>${fileCards[p.id]||""}<span class="price">')
 .replace('Included collections',()=> "Included '+(p.id==='black-steel-and-pine-storage-bundle'?'packs':"+JSON.stringify([STORAGE_BUNDLE.id,EUCALYPTUS_SET.id,ASH_DINING_SET.id,CEMENT_SET.id])+".includes(p.id)?'pieces':'collections')+'")
 .replace('function add(id){',()=> 'function add(id){for(const set of '+JSON.stringify([STORAGE_BUNDLE.id,EUCALYPTUS_SET.id,ASH_DINING_SET.id,CEMENT_SET.id])+'.map(get)){if(!set?.active)continue;if(id===set.id)bag=bag.filter(part=>!set.members.includes(part));else if(bag.includes(set.id)&&set.members.includes(id))return cart()}')
 .replace('Review product format and license details before purchase.','')
 .replace('function render(){',()=> 'const licenceLink='+JSON.stringify(licenceLink)+';\nconst fileCards='+fileCardsJson(collection?items:publicListings.filter(p=>p.category==='Lighting'||p.id===CARAMEL_CLUB.id||p.id===GREEN_BARREL.id||p.id===HIGH_BACK_SWIVEL.id||p.id===BLACK_MESH_CHAIR.id||p.id===MANGO_CONSOLE.id||p.id===STEEL_PINE_MEDIA.id||p.id===CREAM_CHAISE.id||p.id===HONEY_ACACIA.id||p.id===STEEL_PINE_SET.id||p.id===WAVE_CREDENZA.id||p.id===WALNUT_DIVIDER.id||p.id===STEEL_PINE_BOOKCASE.id||p.id===NARROW_STEEL_PINE_BOOKCASE.id||p.id===PINE_CONSOLE.id||p.id===PINE_BEDSIDE.id||p.id===OVAL_VANITY.id||p.id===OAK_CONSOLE.id))+';\nconst setLinks='+JSON.stringify(setLinkMarkup).replace(/</g,'\\u003c')+';\nfunction render(){')
 .replace('</button></div></div></article>',()=>'</button></div>${setLinks[p.id]||""}</div></article>')
 .replace('alt="${esc(p.name)} catalog"','alt="${esc(previewAlt(p))}"')
 .replace('alt="${esc(p.name)} preview"','alt="${esc(previewAlt(p))}"')
 .replace('alt="${esc(m.name)}"','alt="${esc(previewAlt(m))}"')
 .replace("${members.slice(0,4).map",()=>"${p.previewViews||[\"ash-dining-set\",\"chestnut-chesterfield-set\",\"spool-201-202-outdoor-set\",\"eucalyptus-outdoor-dining-seating-set\"].includes(p.id)?'<img style=\"grid-column:1/-1;object-fit:contain;background:white\" src=\"'+esc(image(p))+'\" alt=\"'+esc(previewAlt(p))+'\">':members.slice(0,4).map")
 .replace("${members.length} collections",()=>"${members.length} ${p.id===\"black-steel-and-pine-storage-bundle\"?\"packs\":[\"cement-track-arm-sofa-bundle\",\"ash-dining-set\",\"spool-201-202-outdoor-set\",\"eucalyptus-outdoor-dining-seating-set\",\"chestnut-chesterfield-set\"].includes(p.id)?\"pieces\":\"collections\"}").replace('<button type="button" data-cat="Wallpaper"', '<button type="button" data-cat="Furniture" aria-pressed="false">Furniture</button><button type="button" data-cat="Lighting" aria-pressed="false">Light Fixtures</button><button type="button" data-cat="Wallpaper"').replace('<button type="button" class="bag" id="cartBtn" aria-label="Shopping bag">Bag <span id="bagCount">0</span></button>','<div class="nav-actions"><button type="button" id="websiteShare" class="website-share" aria-label="Share website" title="Share website"><svg class="share-symbol" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3m-4 4 4-4 4 4M8 10H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2"/></svg><svg class="share-confirmation" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg></button><button type="button" class="bag" id="cartBtn" aria-label="Shopping bag">Bag <span id="bagCount">0</span></button></div>').replace('</head>',()=>specStyle+collectionStyle+'<script>('+previewRecovery.toString()+')();</script></head>')
 .replace('function initFilters(){',()=>[createProductSearch,isChair,isSofa,decorativeDetailType,shopCollection,productRoom,inCollection,outdoorType,groupShopItems,previewAlt,collectionCards].map(f=>f.toString()).join('\n')+'\nconst collectionSlugs='+JSON.stringify(collectionSlugs)+';\nconst collectionPage='+JSON.stringify(collection)+';\nconst searchProducts=createProductSearch();\nfunction initFilters(){')
 .replaceAll("catalog.filter(p=>p.active&&p.kind!=='bundle'", "catalog.filter(p=>p.active&&(collectionPage?inCollection(p,collectionPage):p.kind!=='bundle')")
 .replace("&&(!q||[p.name,p.era,p.category,p.material,p.desc].join(' ').toLowerCase().includes(q)));$('count').textContent=list.length+' '+(list.length===1?'collection':'collections');",
  " );const filtered=!!(era||mat||cat!=='All');const grouped=searchProducts(list,q,filtered);list=grouped.products;const displayCount=grouped.groups.length||grouped.count;const noun=q||filtered||collectionPage==='outdoor-furniture'||collectionPage==='cabinets-and-storage'?'products':collectionPage.replaceAll('-', ' ')||'collections';$('count').textContent=displayCount+' '+(displayCount===1?noun.slice(0,-1):noun);")
 .replace("$('products').innerHTML=list.length?list.map(p=>","$('products').innerHTML=displayCount?collectionCards(grouped.groups)+list.map(p=>")
 .replace('No collections match these filters.','No items match these filters.').replace('function detail(id){',()=>productSpecs.toString()+'\nfunction detail(id){').replace('<p>${esc(p.desc)}</p>${members.length?',()=>'${productSpecs(p)}${members.length?').replace('const image=p=>',"const image=p=>p?.id==='ash-dining-set'?'/social/ash-dining-set.jpg':"+storefrontCatalog.filter(p=>p.active&&(p.previewViews||p.id===MANGO_CONSOLE.id||p.id===ASH_TABLE_200.id||p.id===ASH_TABLE.id||p.id===DOCKSTA.id||p.category==='Lighting'||p.id===ROUND_ARM_SOFA.id||p.id===BONDHOLMEN_LOVESEAT.id||p.id===BONDHOLMEN_ARMCHAIR.id||p.id===EUCALYPTUS_SET.id||p.id===RECTANGULAR_EUCALYPTUS.id||p.id===EUCALYPTUS_TABLE.id||p.id===ASH_PADDED_CHAIR.id||p.id===CURVED_ASH_CHAIR.id||p.id===WOVEN_RATTAN_ARMCHAIR.id||p.id===ACACIA_RECLINER.id||p.id===LOW_ARM_SECTIONAL.id||p.id===BLUE_CHAISE.id||p.room==='Millwork'||p.id.startsWith('chestnut-chesterfield-'))&&Object.hasOwn(SOFA_ART,p.image)).map(p=>"p?.id==="+JSON.stringify(p.id)+"?"+JSON.stringify(previewUrl(p.id,p.image))+":").join('')+"p?.id==='lyncohome-walnut-lift-top-coffee-table'?'/preview/lyncohome-walnut-lift-top-coffee-table-reference.jpg':p?.id==='cherry-slat-bookcase'?'/preview/cherry-slat-bookcase-reference.jpg':p?.id==='staggered-grid-bookcase'?'/preview/staggered-grid-bookcase-reference.jpg':p?.id==='eight-bay-walnut-bookcase'?'/preview/eight-bay-walnut-bookcase-reference.jpg':p?.id==='geometric-half-moon-bookcase-set'?'/preview/geometric-half-moon-bookcase-set-reference.jpg':p?.id==='sunmory-tree-bookcase'?"+JSON.stringify(SUNMORY.image)+":p?.id==='spool-201-202-outdoor-set'?'/preview/spool-201-202-outdoor-set.jpg':p?.id==='spool-202-outdoor-sofa'?'/preview/spool-202-outdoor-sofa-reference.jpg':p?.id==='"+FLOWS.id+"'?"+JSON.stringify(FLOWS.image)+":p?.id==='carver-round-nero-dining-table'?'/preview/carver-round-nero-dining-table-reference.jpg':p?.id==='carver-round-teak-dining-table'?'/preview/carver-round-teak-dining-table-reference.jpg':p?.id==='"+ANTINOMIA.id+"'?"+JSON.stringify(ANTINOMIA.image)+":p?.id==='"+CORVUS.id+"'?"+JSON.stringify(CORVUS.image)+":p?.id==='"+PATIO_TABLE.id+"'?"+JSON.stringify(PATIO_TABLE.image)+":p?.id==='"+SPOOL201.id+"'?"+JSON.stringify(SPOOL201.image)+":p?.id==='"+PATIO_CHAIR.id+"'?"+JSON.stringify(PATIO_CHAIR.image)+":p?.id==='"+PATIO_LISTING.id+"'?"+JSON.stringify(PATIO_LISTING.image)+":p?.id==='"+CARAMEL_LISTING.id+"'?"+JSON.stringify(CARAMEL_LISTING.image)+":p?.id==='"+EXECUTIVE_LISTING.id+"'?"+JSON.stringify(EXECUTIVE_LISTING.image)+":p?.id==='"+SECTIONAL_LISTING.id+"'?"+JSON.stringify(SECTIONAL_LISTING.image)+":p?.id==='"+TUFTED_LISTING.id+"'?"+JSON.stringify(TUFTED_LISTING.image)+":p?.id==='"+SOFA_LISTING.id+"'?"+JSON.stringify(SOFA_LISTING.image)+":"+JSON.stringify(Object.keys(BRANDED_PREVIEW))+".includes(p?.id)?'/preview/branded/'+p.id+'.svg?v=dds1':['gold','marble'].includes(p?.id)?'/preview/catalog/'+p.id+'.webp':").replace("${live?'Continue to checkout':'Checkout coming soon'} ↗",'Checkout').replace("${live?'Taxes may apply at checkout.':'Preview only. No payments or downloads are available yet.'}",'USD · digital downloads after verified checkout.');
 if(useTiles){
  // The bundle section is hidden on these pages. Don't request its images.
  raw=raw.replace("$('bundleGrid').innerHTML=catalog.filter", "$('bundleGrid').innerHTML=collectionPage?'':catalog.filter")
   .replace('function render(){',()=> 'const tileSources='+JSON.stringify(collectionTileSources(items))+';\n'+
    tileAttributes.toString()+'\nfunction render(){const columns=matchMedia("(min-width:1151px)").matches?3:2;')
   .replace('collectionCards(grouped.groups)+list.map(p=>','collectionCards(grouped.groups)+list.map((p,index)=>')
   .replace('loading="lazy" src="${image(p)}"',()=>'${tileAttributes(p,index,columns)}')
   .replace('</head>','<style>.collection-layout #products:empty{min-height:100vh}</style></head>');
 }
 if(collection){
  raw=raw.replace('</head>',periodStyle+'</head>')
   .replace('<select id="era"','<select id="era" aria-describedby="period-note"')
   .replace('</select></div></div>','</select></div>'+periodNote(collection)+'</div>');
  raw=raw.replace('<div class="grid" id="products"></div>',grid=>items.length?
    '<div class="collection-layout">'+collectionMenu(items,title)+grid+'</div>':grid);
  raw=raw.replace('<body>','<body class="collection-page '+collection+'-page">').replace(/<section class="hero">[\s\S]*?<\/section>/,'').replace('<title>Digital Design Supply | Digital design assets created by designers, for designers.</title>','<title>'+seoEscape(title)+' | Digital Design Supply</title>').replace('<meta name="description" content="Digital design assets created by designers, for designers.">','<meta name="description" content="Shop individual digital ' +singular+' models, drafting views and 3D design assets at Digital Design Supply.">').replace('href="#" aria-label="Digital Design Supply home"','href="/" aria-label="Digital Design Supply home"').replace('<a href="#shop">Collections</a>','<a href="/#shop">Collections</a>').replace('<a href="#bundles">Bundles</a>','<a href="/#bundles">Bundles</a>').replace('<a href="#about">About</a>','<a href="/#about">About</a>').replace('<div class="section-head"><h2>Shop collections</h2>','<a class="collection-back" href="/#shop">← All collections</a><div class="section-head"><h1>'+seoEscape(title)+'</h1>').replaceAll('Search assets','Search '+seoEscape(title.toLowerCase()));
 }
 if(!collection){
  // Keep individual search results and featured downloads on the same product template.
  raw=raw.replace('<body>','<body class="dds-home">')
   .replace(/<section class="hero">[\s\S]*?<\/section>/,homeHero)
   .replace('<div class="section-head"><h2>Shop collections</h2><span id="count" aria-live="polite"></span></div>',
    ()=>`<div class="section-head shop-heading"><h2>Shop collections</h2><span id="count" aria-live="polite">${homeGroups.length} collections</span></div>`)
   .replace('<div class="grid" id="products"></div>',grid=>grid+
    `<div class="shop-assurance"><span>${importPromise} ${licenceLink}</span><a href="#reading-room">See the CAD, PNG &amp; 3D workflow →</a></div><!--delivery-total-->`)
   .replace("$('products').innerHTML=displayCount?collectionCards(grouped.groups)+list.map(p=>",
     "const browsing=grouped.groups.length>0;const productCards=list.map(p=>")
   .replace('${fileCards[p.id]||""}<div class="card-actions">',()=>
     '${browsing&&fileCards[p.id]?\'<details class="bundle-files"><summary>Included files and views</summary>\'+fileCards[p.id]+\'</details>\':fileCards[p.id]||""}<div class="card-actions">')
   .replace(".join(''):'<div class=\"empty\"><p>No items match these filters.", ()=>
    `.join('');
$('featured').hidden=!browsing||!list.length;
$('featured-products').innerHTML=browsing?productCards:'';
$('products').innerHTML=displayCount?collectionCards(grouped.groups)+(browsing?'':productCards):'<div class="empty"><p>No items match these filters.`)
   .replace('<h2>Built for the creative process.</h2>','<h2>One asset. Every stage of design.</h2>')
   .replace(/<div class="shell about">[\s\S]*?(?=<\/div><\/div><\/section>)/,about=>about+studioNote)
   .replace('Digital Design Supply brings together digital design resources for scenic designers, production designers, artists and visual storytellers.','Digital Design Supply was created by designers, for designers. We know that a single project moves between inspiration, 3D modeling, visualization and technical drafting. You shouldn’t have to source the same object again at every stage.')
   .replace('<title>Digital Design Supply | Digital design assets created by designers, for designers.</title>','<title>Digital Design Supply | Design Assets from Concept to Drafting</title>')
   .replace('<meta name="description" content="Digital design assets created by designers, for designers.">','<meta name="description" content="Digital design assets created by designers, for designers. Coordinated 3D models, transparent images and CAD drawings support concept development, modeling, rendering and drafting.">');
 }else{
  raw=raw.replace('<span id="count" aria-live="polite"></span></div><div class="filters"','<span id="count" aria-live="polite"></span></div><p class="collection-intro">'+seoEscape(definitions.collectionIntro(title,items,collectionDefinitions[collection]))+'</p><p class="collection-intro"><strong>'+importPromise+'</strong> We tested FBX and OBJ imports in Blender 4.3. '+licenceLink+'</p>'+armchairOffer+'<div class="filters"');
 }
 const script='<script>catalog=SEED;bag=bag.filter(id=>catalog.some(p=>p.id===id&&p.active));save("sf-bag",bag);const originalCart=cart;cart=function(){originalCart();const b=$("checkout");if(b){b.textContent="Checkout";const p=b.parentElement.querySelector("p.muted");if(p)p.textContent="USD · digital downloads after verified checkout."}};$("cartBtn").onclick=cart;checkout=async function(){const msg=$("checkoutMessage"),b=$("checkout");b.disabled=true;try{window.ddsCheckout(bag)}catch{}try{const requestId=crypto.randomUUID();const r=await fetch("/api/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ids:bag,requestId,metrics:window.ddsAnalyticsAllowed?.()===true})});const d=await r.json();if(!r.ok)throw Error(d.error);location.assign(d.url)}catch(e){msg.textContent=e.message;b.disabled=false}};const owner=$("adminBtn");if(owner)owner.style.display="none";initFilters();render();</script>';
 raw=raw.replace(/<footer\b/i,()=>feedbackInvite+'<footer').replace(/function track\(type,id=''\)\{[^\n]+\}/,()=> 'function track(type,id=\'\'){if(window.sfAnalytics)window.sfAnalytics(type,id);else (window.sfPendingAnalytics=window.sfPendingAnalytics||[]).push([type,id])}').replace('</body>',script+'<script>('+productImageViewer.toString()+')();</script>'+analyticsNotice+'<script>'+analyticsScript()+'for(const a of (window.sfPendingAnalytics||[]))window.sfAnalytics(...a);delete window.sfPendingAnalytics;</script><script>('+installWebsiteShare.toString()+')();</script></body>');
 raw=raw.replace('</head>',()=>seoStyles+(collection?'':'<style>'+resources.css+'</style>')+(collection?'':'<meta name="google-site-verification" content="gWCZIO1Kxx2k1DbDAsIvuOODFqIVJ4X3ebeufmwTCG0">')+'</head>').replace('<section class="section bundle-section" id="bundles">',section=>(collection?seoDirectory(collection):homeSample()+'<!--reading-room-->')+section);
 raw=raw.replace('</head>',`<style>
.search-wrap{position:relative;min-width:130px;grid-column:1/-1;grid-row:1}
.collection-page .search-wrap{flex:1;max-width:540px}
#product-suggestions{position:absolute;left:0;top:calc(100% + 5px);z-index:20;width:max(100%,290px);max-width:88vw;max-height:40vh;overflow:auto;background:var(--white);border:1px solid var(--line);border-radius:9px;box-shadow:0 8px 24px #0002}
#product-suggestions [role=option]{cursor:pointer;font-size:14px;text-align:left;padding:12px;line-height:1.4}
#product-suggestions [role=option]:hover,#product-suggestions [aria-selected=true]{background:var(--ink);color:var(--white)}
@media(max-width:760px){.collection-page .search-wrap{flex:1 1 100%;max-width:none}#product-suggestions{width:100%}}
</style></head>`);
 if(!collection && !productId){
   const stories=customerStories.renderStories(safeHtml);
   if(stories)raw=raw.replace('</head>',()=>'<style>'+customerStories.css+'</style></head>')
     .replace('<section class="section" id="about">',about=>stories+about);
 }
 if(!collection){
  raw=promo.decorate(raw.replace('<section class="section" id="about">',about=>
   featuredSection+resources.home()+
   '<details class="shell home-directory"><summary>Browse all assets and design guides</summary>'+seoDirectory('')+'</details>'+about));
 }
 if(!canCheckout)raw=raw.replace(/(<div id="demoBanner"[^>]*>)[^<]*/,'$1Checkout is temporarily closed.');
 if(!collection||collection==='chairs'||collection==='outdoor-furniture')raw=raw.replace('</head>',()=>'<style>'+mobileShopStyle+'</style></head>');
 // Cache only the shared layout. Apply product-specific metadata below.
 if(useTiles||process.argv.includes('--self-test'))layoutCache.set(layoutKey,raw);
 }
 // Keep existing share URLs and product-window behavior. Consolidate duplicate query URLs
 // into the permanent, server-rendered product page for search indexing.
 let decorated=sharing.decorate(raw,productId);
 const product=seoById.get(productId);
 if(product){
  decorated=decorated.replace(/<link rel="canonical" href="[^"]*">/,()=>'<link rel="canonical" href="'+storeDomain+productPath(product)+'">'+seoJson(productSchema(product,canCheckout)));
 }else{
  const canonical=storeDomain+'/'+collection;
  const socialTitle=collection==='outdoor-furniture'?'Outdoor Furniture 3D Models for SketchUp & Blender | Digital Design Supply':collection==='light-fixtures'?'3D Light Fixtures for SketchUp & Blender | Digital Design Supply':collection==='decorative-details'?'Decorative Details & Architectural Ornaments | Digital Design Supply':collection==='cabinets-and-storage'?'Cabinets & Storage 3D Models for SketchUp & Blender | Digital Design Supply':collection==='bookcases'?'3D Bookcase Models for SketchUp & Blender | Digital Design Supply':collection==='tables'?'3D Table Models for SketchUp & Blender | Digital Design Supply':collection==='chairs'?'3D Chair Models for SketchUp & Blender | Digital Design Supply':collection==='sofas'?'3D Sofa Models for SketchUp & Blender | Digital Design Supply':'3D Models, CAD & Set Design Assets | Digital Design Supply';
  const title=collectionTitles[collection]||socialTitle;
  const description=collection==='outdoor-furniture'?'Browse outdoor chairs, sofas, dining tables and patio sets for SketchUp and Blender. Download matching PNG views and scaled CAD drawings.':collection==='light-fixtures'?'Browse wall sconces, pendant lamps, floor lamps, desk lamps and pendant shades for SketchUp and Blender. Each lighting model includes transparent PNG views and scaled CAD drawings.':collection==='decorative-details'?'Shop decorative architectural details, pilaster capitals, cartouches, millwork and ornaments, with coordinated 3D models, CAD and image assets where included.':collection==='cabinets-and-storage'?'Browse credenzas, media consoles and other storage furniture for SketchUp and Blender. Each download includes scaled CAD drawings and transparent PNG views.':collection==='bookcases'?'Explore bookcase and bookshelf models for SketchUp and Blender with matching scaled CAD drawings and transparent PNG views.':collection==='tables'?'Shop dining and outdoor table models for SketchUp and Blender with scaled CAD drawings and transparent PNG views.':collection==='chairs'?'Shop digital dining, office, living room and outdoor chair models, with matching CAD and PNG views where included.':collection==='sofas'?'Shop digital sofa and sectional 3D furniture models for rendering, concept development and drafting.':'Download 3D furniture models for SketchUp and Blender, CAD drawings and transparent PNG views for scenic design, film sets and interiors.';
  let extra=productId?'<meta name="robots" content="noindex, follow">':collection?seoJson(website):homeSchema;
  if(!collection&&!productId){
   extra+=faqStyle;
   decorated=decorated.replace('</main>',()=>faqSection+'</main>');
  }
  if(collection&&!productId)extra+=items.map(p=>seoJson(productSchema(p,canCheckout))).join('');
  decorated=decorated.replace(/<title>[^<]*<\/title><meta name="description" content="[^"]*">/,()=>!productId?seoHead({title,socialTitle},description,canonical,'',extra):'<title>'+seoEscape(title)+'</title><meta name="description" content="'+seoEscape(description)+'"><link rel="canonical" href="'+canonical+'">'+extra);
 }
 return decorated;
}
const brandAssets=new Map(['dds-logo.svg','dds-logo-reverse.svg','dds-mark.svg'].map(file=>
 ['/'+file,fs.readFileSync(path.join(__dirname,'..',file))]
));
const appleTouchIcon=fs.readFileSync(path.join(__dirname,'..','apple-touch-icon.png'));
function makeServer(deps={}){const call=deps.stripe||stripe,storage=deps.checkFiles||checkFiles,download=deps.openFile||openFile,isEnabled=deps.enabled||enabled,isConfigured=deps.configured||configured;
const previewCache=createPublicPreviewCache(storage,download);
const deliveries=require('./delivery-count.cjs')(call,orderRef);
const receiptJob=receiptProcessor(id=>verifyOrder(id,null,call,true),order=>sendReceipt(order,call),heycatch.purchase);
if(isConfigured())deliveries.current();
const server=http.createServer(async(req,res)=>{
res.setHeader('Strict-Transport-Security','max-age=31536000; includeSubDomains');
let stage='request';try{const u=new URL(req.url,'http://localhost'),browser=cookie(req);
if(u.pathname==='/download')res.setHeader('X-Robots-Tag','noindex, nofollow');
const nextStore=storefrontRedirect(req,u);
const shortLink=(req.method==='GET'||req.method==='HEAD')&&heycatch.redirect(u.pathname);
if(shortLink){res.writeHead(302,{...headers,Location:shortLink});return res.end()}
const withAnalytics=html=>html.replace('</head>',()=>heycatch.head(req)+'</head>');
if(nextStore){res.writeHead(302,{...headers,Location:nextStore});return res.end()}
if(u.pathname.startsWith('/promo/')&&await promo.serve(req,res,u.pathname,headers))return;
if(['GET','HEAD'].includes(req.method)){
 const file=catalogueFiles.get(u.pathname);
 if(file){
  const h={...headers,'Content-Type':file.type+'; charset=utf-8','Cache-Control':'public, no-cache',ETag:file.etag};
  const tags=(req.headers['if-none-match']||'').split(',').map(tag=>tag.trim().replace(/^W\//,''));
  if(tags.includes(file.etag)||tags.includes('*')){res.writeHead(304,h);return res.end()}
  res.writeHead(200,h);
  return res.end(req.method==='HEAD'?undefined:file.body);
 }
 if(u.pathname==='/robots.txt'){
  res.writeHead(200,{...headers,'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=3600'});
  return res.end(req.method==='HEAD'?undefined:seoRobots());
 }
 if(u.pathname===licence.path+'/'||u.pathname===changelog.path+'/'){
  res.writeHead(301,{...headers,Location:u.pathname.slice(0,-1)});
  return res.end();
 }
 const group=infoPages.find(g=>g.path===u.pathname);
 const productMatch=/^\/products\/([a-z0-9-]+)$/.exec(u.pathname);
 const product=productMatch&&seoById.get(productMatch[1]);
 if(group||product){
  if(req.method==='GET'&&!internalTraffic(req))event('store_view');
  const h={...headers,'Content-Type':'text/html; charset=utf-8'};
  if(group===changelog&&req.method==='HEAD'){
   h['X-Catalogue-Day']=catalogueDay;
   if(process.env.RENDER_GIT_COMMIT)h['X-Catalogue-Revision']=process.env.RENDER_GIT_COMMIT;
  }
  if(!browser)h['Set-Cookie']='sf_prod='+crypto.randomBytes(32).toString('hex')+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800';
  res.writeHead(200,h);
  if(req.method==='HEAD')return res.end();
  const html=group===changelog?changelogPage():
    resources.pages.includes(group)?resourcePage(group):
    group===licence?licencePage():
    (group===comparison||group===comparison.warehouse)?seoComparisonPage(group):
    group?seoCategoryPage(group):seoProductPage(product,isEnabled());
  return res.end(withAnalytics(html));
 }
}
if(['GET','HEAD'].includes(req.method)&&u.pathname==='/apple-touch-icon.png'){
  res.writeHead(200,{...headers,'Cache-Control':'public, max-age=3600','Content-Type':'image/png','Content-Length':appleTouchIcon.length});
  return res.end(req.method==='HEAD'?undefined:appleTouchIcon);
 }
if(req.method==='GET'&&brandAssets.has(u.pathname)){
 res.writeHead(200,{...headers,'Cache-Control':'public, max-age=3600','Content-Type':'image/svg+xml; charset=utf-8','Content-Security-Policy':"default-src 'none'; sandbox"});
 return res.end(brandAssets.get(u.pathname));
}
if(sharing.serveArt(req,res,u.pathname))return;
if(['GET','HEAD'].includes(req.method)&&tileAssets.has(u.pathname)){
 const tile=tileAssets.get(u.pathname);
 return sendPublicPreview(req,res,tile,tile.mime||'image/webp');
}
const bookcaseCropId=/^\/preview\/bookcase-collection\/([a-z0-9-]+)\.svg$/.exec(u.pathname)?.[1];
if(['GET','HEAD'].includes(req.method)&&bookcaseCropId&&Object.hasOwn(BOOKCASE_COLLECTION_CROPS,bookcaseCropId)){
 stage='public bookcase collection thumbnail';return sendPublicPreview(req,res,await brandedPreview(bookcaseCropId,previewCache,BOOKCASE_COLLECTION_CROPS[bookcaseCropId]),'image/svg+xml; charset=utf-8')}
const tableCropId=/^\/preview\/table-collection\/([a-z0-9-]+)\.svg$/.exec(u.pathname)?.[1];
if(['GET','HEAD'].includes(req.method)&&tableCropId&&Object.hasOwn(TABLE_COLLECTION_CROPS,tableCropId)){
 stage='public table collection thumbnail';return sendPublicPreview(req,res,await brandedPreview(tableCropId,previewCache,TABLE_COLLECTION_CROPS[tableCropId]),'image/svg+xml; charset=utf-8')}
const sofaCropId=/^\/preview\/sofa-collection\/([a-z0-9-]+)\.svg$/.exec(u.pathname)?.[1];
if(['GET','HEAD'].includes(req.method)&&sofaCropId&&Object.hasOwn(SOFA_COLLECTION_CROPS,sofaCropId)){
 stage='public sofa collection thumbnail';return sendPublicPreview(req,res,await brandedPreview(sofaCropId,previewCache,SOFA_COLLECTION_CROPS[sofaCropId]),'image/svg+xml; charset=utf-8')}
const brandedId=/^\/preview\/branded\/([a-z0-9-]+)\.svg$/.exec(u.pathname)?.[1];
if(['GET','HEAD'].includes(req.method)&&brandedId&&brandedId!=='london'&&Object.hasOwn(BRANDED_PREVIEW,brandedId)){
 stage='public branded catalog preview';return sendPublicPreview(req,res,await brandedPreview(brandedId,previewCache),'image/svg+xml; charset=utf-8')}
if(['GET','HEAD'].includes(req.method)&&/^\/preview\/catalog\/(gold|marble)\.webp$/.test(u.pathname)){
 stage='public central catalog preview';const id=u.pathname.split('/').pop().slice(0,-5),f=CENTRAL_PREVIEWS[id];return sendPublicPreview(req,res,await previewCache.get(f),'image/webp')}
if(['GET','HEAD'].includes(req.method)&&[...Object.keys(SOFA_ART),'/preview/amish-shaker-chair.jpg',CHAIR_LISTING.image,FLORAL_ARCHIVE_LISTING.image,WINGBACK_LISTING.image,CANE_LISTING.image,CLUB_LISTING.image,BENTWOOD_LISTING.image,BENTWOOD_LEGACY_URL,BENTWOOD_REAR_URL,BENTWOOD_CAD_URL].includes(u.pathname)){
 stage='public catalog preview';if(localCards.has(u.pathname))return sendPublicPreview(req,res,localCards.get(u.pathname),'image/jpeg');const f=SOFA_ART[u.pathname]||((u.pathname===BENTWOOD_LISTING.image||u.pathname===BENTWOOD_LEGACY_URL)?BENTWOOD_PREVIEW:u.pathname===BENTWOOD_REAR_URL?BENTWOOD_REAR_PREVIEW:u.pathname===BENTWOOD_CAD_URL?BENTWOOD_CAD_PREVIEW:u.pathname===CLUB_LISTING.image?CLUB_PREVIEW:u.pathname===CANE_LISTING.image?CANE_PREVIEW:u.pathname===WINGBACK_LISTING.image?WINGBACK_PREVIEW:u.pathname===FLORAL_ARCHIVE_LISTING.image?FLORAL_ARCHIVE_PREVIEW:CHAIR_PREVIEW);return sendPublicPreview(req,res,await previewCache.get(f),f===BENTWOOD_CAD_PREVIEW?'image/png':'image/jpeg')}
if(req.method==='POST'&&u.pathname==='/api/analytics')return receiveAnalytics(req,res);
if(req.method==='GET'&&u.pathname==='/dds-measure'){
 res.writeHead(200,{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"frame-ancestors 'self'"});
 return res.end(`<!doctype html><meta name="referrer" content="no-referrer"><script>
 if(parent!==window&&(localStorage.getItem('sf-analytics-off')!=='1'||location.hash==='#testing')){
 const diagnostic=location.hash==='#testing';
 const id='G-NQ55P0H2R8';
 window.dataLayer=[];function tag(){window.dataLayer.push(arguments)}
 tag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 tag('set','send_page_view',false);
 tag('js',new Date());
 tag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:2592000});
 addEventListener('message',e=>{
 if(e.source!==parent||e.origin!==location.origin||(!diagnostic&&localStorage.getItem('sf-analytics-off')==='1'))return;
 const {name,data}=e.data||{};
 if(diagnostic&&(!data?.debug_mode||name==='purchase'))return;
 if(['dds_tag_test','page_view','faq_view','shop_header_view','shop_header_pass','view_item','add_to_cart','begin_checkout','purchase','file_download'].includes(name))tag('event',name,data);
 });
 const script=document.createElement('script');script.src='https://www.googletagmanager.com/gtag/js?id='+id;if(diagnostic)script.onload=()=>parent.postMessage('dds-loaded',location.origin);document.head.append(script);
 parent.postMessage('dds-ready',location.origin);
 }
 </script>`);
}
if(req.method==='GET'&&u.pathname==='/analytics-page.js'){res.writeHead(200,{...headers,'Content-Type':'application/javascript; charset=utf-8'});return res.end(analyticsScript())}
if(req.method==='GET'&&u.pathname==='/healthz')return json(res,200,{status:'ok',mode:'production',configurationPresent:isConfigured(),checkoutEnabled:isEnabled(),analyticsAttributionVersion:2});
if(['/custom-request','/custom-request.js','/custom-request/mail'].includes(u.pathname))return await require('./custom.cjs')(req,res,u.pathname,{page,json,headers,surveyHost,upstream,heycatch});
if(req.method==='GET'&&u.pathname==='/feedback')return survey(req,res);
if(req.method==='POST'&&u.pathname==='/feedback')return await submitSurvey(req,res);
if(req.method==='GET'&&u.pathname==='/feedback/thanks')return page(res,200,'<h1>Thanks for your feedback.</h1><p>Your suggestions help us decide what to add and improve.</p><a class="btn" href="/#shop">Continue browsing</a>','Visitor feedback');
if(['GET','HEAD'].includes(req.method)&&storefrontPaths.has(u.pathname)){
 const flag=u.searchParams.get('sf_internal');
 if(flag==='1'||flag==='0'){res.writeHead(303,{...headers,Location:u.pathname,'Set-Cookie':'sf_internal='+flag+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+(flag==='1'?31536000:0)});return res.end()}
 if(req.method==='GET'&&!internalTraffic(req))event('store_view');const h={...headers,'Content-Type':'text/html; charset=utf-8'};if(!browser)h['Set-Cookie']='sf_prod='+crypto.randomBytes(32).toString('hex')+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800';res.writeHead(200,h);
 if(req.method==='HEAD')return res.end();
 const html=storefront(u.pathname.split('/')[1],u.searchParams.get('product'),isEnabled());
 return res.end(withAnalytics(u.pathname==='/'&&isConfigured()?promo.withDeliveries(html,deliveries.current()):html))}
if(req.method==='GET'&&u.pathname==='/recover.js'){res.writeHead(200,{...headers,'Content-Type':'application/javascript'});return res.end("const t=location.hash.slice(1);history.replaceState(null,'','/recover');if(t)fetch('/api/recover',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:t})}).then(async r=>{const d=await r.json();if(r.ok)location.replace(d.url);else document.getElementById('recovery-status').textContent='This order link is invalid, expired, or temporarily unavailable.'}).catch(()=>{document.getElementById('recovery-status').textContent='Recovery temporarily unavailable. Reopen your original private link to retry.'});")}
if(req.method==='GET'&&u.pathname==='/recover')return page(res,200,'<div class="eyebrow">Order access</div><h1>Recover your downloads</h1><p id="recovery-status">Open the private link from your original order confirmation or receipt to access your files.</p><script src="/recover.js" defer></script><a href="/">Back to shop</a>');
if(req.method==='POST'&&u.pathname==='/api/recover'){
 if(!isConfigured()||!sameStoreOrigin(req))return json(res,403,{error:'Recovery not available.'});
 let d;try{d=await readBody(req)}catch{return json(res,400,{error:'Invalid recovery request.'})}
 const id=recoveryId(d?.token);if(!id||!allowed('recover:'+hash(id)))return json(res,403,{error:'Recovery not available.'});
 if(!await verifyOrder(id,null,call,true))return json(res,403,{error:'Recovery not available.'});
 const remaining=Number(d.token.split('.')[1])-Math.floor(Date.now()/1000);
 res.setHeader('Set-Cookie','sf_recovery='+d.token+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+remaining);event('order_recovered',{order:orderRef(id)});return json(res,200,{url:'/checkout/return?session_id='+encodeURIComponent(id)})}
if(req.method==='POST'&&u.pathname==='/webhooks/stripe'){
 stage='receipt webhook';if(!emailConfigured())return json(res,503,{error:'Receipt service not configured.'});
 let raw;try{raw=await rawBody(req)}catch{return json(res,400,{error:'Invalid webhook.'})}
 if(!webhookValid(raw,req.headers['stripe-signature'],process.env.STRIPE_WEBHOOK_SECRET))return json(res,400,{error:'Invalid signature.'});
 let e;try{e=JSON.parse(raw)}catch{return json(res,400,{error:'Invalid webhook.'})}
 if(e.livemode!==true||!['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(e.type)||e.data?.object?.metadata?.store!=='stagefold-production-v2')return json(res,200,{received:true});
 await receiptJob(e.data.object.id);
 return json(res,200,{received:true})}
if(req.method==='POST'&&u.pathname==='/api/checkout'){
stage='checkout creation';
if(!isEnabled())return json(res,503,{error:'Checkout is not open yet.'});
if(!sameStoreOrigin(req)||!browser)return json(res,403,{error:'Open the Digital Design Supply storefront first.'});
if(!allowed(browser))return json(res,429,{error:'Please try again later.'});
let d;try{d=await readBody(req)}catch{return json(res,400,{error:'Invalid request.'})}
if(!validCart(d))return json(res,400,{error:'Invalid cart.'});
const items=itemsFor(d.ids);


await preflight(items,call,storage);
const form=checkoutForm(browser,items,req.headers.origin);
if(!internalTraffic(req)&&heycatch.permitted(req,d.metrics))form.set('metadata[dds_metrics]','yes');
const s=await call('POST','checkout/sessions',form,'sf-prod-'+hash(browser+':'+d.requestId+':'+d.ids.join(',')));
if(!sessionItems(s,browser)||typeof s.url!=='string'||!s.url.startsWith('https://checkout.stripe.com/'))throw Error('Invalid checkout session');
res.setHeader('Set-Cookie','sf_prod='+browser+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800');event((req.headers['user-agent']==='StudioSupply-Synthetic-Monitor/1.0'&&internalTraffic(req))?'synthetic_checkout_started':'checkout_started',{order:orderRef(s.id),amount:total(items),products:items.map(p=>p.id)});return json(res,200,{url:s.url})}
if(u.pathname===armchairPath&&['GET','HEAD'].includes(req.method)){
 stage='armchair sample';
 const f=armchairFile;
 const metadata={...headers,'X-Robots-Tag':'noindex','Content-Type':'application/zip',
  'Content-Disposition':'attachment; filename="'+armchairName+'"','Content-Length':String(f.size)};
 if(req.method==='HEAD'){res.writeHead(200,metadata);return res.end()}
 const body=await download(f,await storage([f]));
 res.writeHead(200,metadata);
 await pipeline(Readable.fromWeb(body),res);
 return;
}
if(u.pathname==='/free-sample')return json(res,410,{error:'This download is no longer available.'});

if(req.method==='GET'&&u.pathname==='/checkout/return'){
stage='order confirmation';const id=u.searchParams.get('session_id'),recovered=recoveryId(recoveryCookie(req))===id&&validSession(id),order=isConfigured()&&await verifyOrder(id,browser,call,recovered);if(!order){event((req.headers['user-agent']==='StudioSupply-Synthetic-Monitor/1.0'&&internalTraffic(req))?'synthetic_order_verification_denied':'order_verification_denied');return page(res,403,'<div class="eyebrow">Order verification</div><h1>Order access not verified</h1><p>Use the original checkout browser or open the private link from your order receipt. If payment is pending, reload after confirmation.</p><a href="/">Return to Digital Design Supply</a>')}
event('order_verified',{order:orderRef(id),amount:total(order.items),products:order.items.map(p=>p.id)});return page(res,200,orderPage(order,!recovered))}
if(req.method==='GET'&&u.pathname==='/download'){
stage='paid download verification';const id=u.searchParams.get('session_id'),recovered=recoveryId(recoveryCookie(req))===id&&validSession(id),order=isConfigured()&&await verifyOrder(id,browser,call,recovered),items=order?.items;if(!items)return json(res,403,{error:'Payment or browser authorization not verified.'});
const index=u.searchParams.get('file');if(!/^(0|[1-9][0-9]*)$/.test(index||''))return json(res,404,{error:'File not found.'});const f=uniqueFiles(items)[Number(index)];if(!f)return json(res,404,{error:'File not found.'});
stage='paid download metadata';const token=await storage([f]);stage='paid download content';const body=await download(f,token);
res.writeHead(200,{...headers,'Content-Type':f.filename.endsWith('.png')?'image/png':'application/zip','Content-Disposition':'attachment; filename="'+customerFilename(f)+'"','Content-Length':String(f.size)});
const stream=Readable.fromWeb(body);
let transferred=0;
stream.on('data',chunk=>{transferred+=chunk.byteLength});
await pipeline(stream,res);event('paid_download_completed',{order:orderRef(id),file:index});
if(transferred===f.size&&!internalTraffic(req)&&req.headers['user-agent']!=='StudioSupply-Synthetic-Monitor/1.0'&&
   items.some(p=>p.amount>0&&p.files.some(file=>file.file===f.file))){
 deliveries.record(order.s,index).catch(()=>console.warn('Could not record a completed asset delivery'));
}
return}
// Give visitors following a broken page link a way back while retaining JSON for API clients.
if(req.method==='GET'&&req.headers.accept?.includes('text/html')&&!/^\/(?:api|webhooks|checkout|download|preview|social|promo)(?:\/|$)/.test(u.pathname)){
 return page(res,404,'<h1>Page not found</h1><p>This link may be out of date.</p><a class="btn" href="/#shop">Browse collections</a>','Page not found');
}
return json(res,404,{error:'Not found.'})
 }catch(e){const reason=/^(Stripe request failed: [0-9]{3}|Dropbox (token exchange|metadata|download) failed HTTP [0-9]{3}|Delivery file mismatch|Wrong delivery file|[A-Za-z ]+ transport failure)$/.test(e.message)?e.message:(e.name==='SyntaxError'?'invalid upstream response':'unexpected error');console.error('Stagefold request failed at '+stage+': '+reason);event('request_failure',{stage,reason});if(res.headersSent){res.destroy();return}if((stage.startsWith('public ')&&stage.includes('preview'))||stage==='public sofa collection thumbnail'){res.writeHead(503,{...headers,'Retry-After':'3','Content-Type':'text/plain; charset=utf-8'});return res.end('Preview temporarily unavailable. Please retry.')}if(stage.startsWith('paid download'))return page(res,502,'<h1>Download temporarily unavailable</h1><p>Your existing order can be retried without making another payment. Go back to your order page and select the download again.</p>');return json(res,502,{error:'Checkout or delivery is temporarily unavailable.'})}});
 server.warmPublicPreviews=async()=>{
  const files=[...new Map([SECTIONAL_REFERENCE,TUFTED_REFERENCE,SOFA_PREVIEW,CHAIR_PREVIEW,FLORAL_ARCHIVE_PREVIEW,WINGBACK_PREVIEW,CANE_PREVIEW,CLUB_PREVIEW,BENTWOOD_PREVIEW,...Object.values(CENTRAL_PREVIEWS),...Object.values(SOFA_ART).filter(f=>!f.local),BENTWOOD_REAR_PREVIEW,BENTWOOD_CAD_PREVIEW].map(f=>[f.file,f])).values()];
  let warmed=0;for(let i=0;i<files.length;i+=2){const results=await Promise.allSettled(files.slice(i,i+2).map(f=>previewCache.get(f)));warmed+=results.filter(r=>r.status==='fulfilled').length}
  console.log('Public preview cache warmup: '+warmed+'/'+files.length+' verified images');
 };
 return server;
}
async function selfTest(){const assert=require('node:assert/strict');
{
 const order={s:{metadata:{}}};
 let receipts=0,purchases=0;
 const processReceipt=receiptProcessor(async id=>id==='paid'?order:null,async ({s})=>{
  receipts++;
  s.metadata.sf_receipt_sent='yes';
 },async()=>{purchases++});
 await processReceipt('unverified');
 assert.equal(purchases,0);
 await Promise.all([processReceipt('paid'),processReceipt('paid')]);
 await processReceipt('paid');
 assert.equal(receipts,1);assert.equal(purchases,1);
 console.log('Verified purchase and concurrent webhook retry tests passed');
}
{
 const nonce='a'.repeat(64),host=new URL(storeDomain).host;
 const req={headers:{host,cookie:'sf_survey='+nonce}};
 const form=new URLSearchParams({_survey_token:surveyToken(nonce,host)});
 assert(surveyAuthorized(req,form,storeDomain));
 assert(surveyAuthorized({headers:{...req.headers,origin:'null'}},form,storeDomain));
 assert(surveyAuthorized({headers:{...req.headers,origin:storeDomain}},form,storeDomain));
 assert(!surveyAuthorized({headers:{...req.headers,origin:'https://example.org'}},form,storeDomain));
 assert(!surveyAuthorized({headers:{...req.headers,'sec-fetch-site':'cross-site'}},form,storeDomain));
 assert(!surveyAuthorized({headers:{host}},form,storeDomain));
 assert(!surveyAuthorized(req,new URLSearchParams(),storeDomain));
 assert(!surveyAuthorized({headers:{...req.headers,host:'example.org'}},form,storeDomain));
 console.log('Survey CSRF tests passed: privacy-restricted origins accepted only with valid cookie-bound token');
}
 // Cold-request coalescing, one retry, byte integrity, stale fallback, recovery and expiry.
 {
  let t=1000,reads=0,mode='transient';const events=[];
  const f={file:'test-public-preview',filename:'preview.jpg',size:4};
  const cache=createPublicPreviewCache(async()=>true,async()=>{reads++;
   if(mode==='transient'&&reads===1)return new Response(Buffer.from([1])).body;
   if(mode==='outage')throw Error('Dropbox download failed HTTP 503');
   return new Response(Buffer.from(mode==='updated'?[4,3,2,1]:[1,2,3,4])).body;
  },{now:()=>t,wait:async()=>{},ttl:10,maxStale:10000,maxBytes:64,log:(e)=>events.push(e)});
  const pair=await Promise.all([cache.get(f),cache.get(f)]);
  assert.equal(reads,2);assert.deepEqual(pair[0].bytes,Buffer.from([1,2,3,4]));assert.equal(pair[0].etag,pair[1].etag);
  assert.equal((await cache.get(f)).status,'HIT');assert.equal(reads,2);
  mode='outage';t+=11;
  assert.equal((await cache.get(f)).status,'STALE');
  for(let i=0;i<20&&!events.includes('public_preview_origin_failure');i++)await new Promise(r=>setImmediate(r));assert(events.includes('public_preview_origin_failure'));
  assert.deepEqual((await cache.get(f)).bytes,Buffer.from([1,2,3,4]));
  mode='updated';t+=3001;assert.equal((await cache.get(f)).status,'STALE');
  for(let i=0;i<20&&(await cache.get(f)).status!=='HIT';i++)await new Promise(r=>setImmediate(r));assert.deepEqual((await cache.get(f)).bytes,Buffer.from([4,3,2,1]));assert.equal((await cache.get(f)).status,'HIT');
  assert(events.includes('public_preview_recovered'));t+=10001;mode='outage';await assert.rejects(cache.get(f));
  let denied=0;const mismatch=createPublicPreviewCache(async()=>{denied++;throw Error('Delivery file mismatch')},async()=>{throw Error('unexpected download')},{wait:async()=>{},log:()=>{}});
  await assert.rejects(mismatch.get(f),/Delivery file mismatch/);assert.equal(denied,1);
  console.log('Public preview cache retry, coalescing, stale fallback, expiry and recovery tests passed');
 }

assert.equal(normalizeTraffic({utm_source:'Instagram',utm_medium:'organic',utm_campaign:'shaker_chair',referrer:'internal'},attributionCampaigns).utm_campaign,'shaker-chair');
assert.deepEqual(normalizeTraffic({utm_source:'joe@example.com',utm_medium:'private',utm_campaign:'joe@example.com',referrer:'https://secret.example/path'},attributionCampaigns),{traffic_source:'other-tagged',utm_source:null,utm_medium:null,utm_campaign:null,referrer:null});
assert.equal(normalizeTraffic({referrer:'pinterest'},attributionCampaigns).traffic_source,'pinterest');
assert.equal(normalizeTraffic({},attributionCampaigns).traffic_source,'direct-or-unknown');
assert.equal(coarseReferrer('https://l.instagram.com/private?token=123'),'instagram');
assert.equal(coarseReferrer('https://pinterest.com.attacker.example/path'),'other-external');
assert.equal(coarseReferrer('https://digitaldesignsupply.com/chairs'),'internal');
assert.equal(analyticsDevice('Mozilla iPhone'),'mobile');
assert.equal(analyticsDevice('Mozilla Windows NT'),'desktop');
new (require('node:vm').Script)(analyticsScript());
// Build each multi-megabyte page once for the startup assertions. The HTTP tests
// below still exercise the real storefront handlers independently.
const retiredOffer=/free(?! sample pack first[.]| sample<\/a>)[-_\s]+(?:digital[-_\s]+design[-_\s]+supply[-_\s]+)?(?:sample|example)|data-open="sample"|(?:products\/|social\/|[?&]product=)sample\b|ddsFreeDownload|sage damask|free Chesterfield sofa/i;
assert(!Object.hasOwn(CENTRAL_PREVIEWS,'sample'));
assert(!fs.existsSync(path.join(__dirname,'..','social','sample.jpg')));
assert.doesNotMatch(customerFilename(PRODUCTS.sample.files[0]),retiredOffer);
// A returning visitor can still have an old preview catalogue and bag.
{
 const restore=template.slice(template.indexOf("bag=safeJSON('sf-bag'"),template.indexOf('async function api('));
 const saved=[{id:'sample',active:true},{id:CHAIR_LISTING.id,active:true}];
 const context={live:false,metrics:{},safeJSON:(key,fallback)=>key==='sf-bag'?saved.map(p=>p.id):key==='sf-preview-catalog'?saved:fallback};
 require('node:vm').runInNewContext(restore,context);
 assert.deepEqual(context.catalog,[saved[1]]);
 assert.deepEqual(context.bag,[CHAIR_LISTING.id]);
}
const testHomeHtml=storefront(),testChairsHtml=storefront('chairs'),testSofasHtml=storefront('sofas'),testTablesHtml=storefront('tables');
for(const html of [testHomeHtml,testChairsHtml,testSofasHtml,testTablesHtml]){assert(html.includes('id="websiteShare"'));assert(/<div class="nav-actions"><button[^>]*id="websiteShare"[\s\S]*?<button[^>]*id="cartBtn"/.test(html));assert(!html.includes('aria-label="Share website">Share</button>'));assert(html.includes('navigator.share'));assert(html.includes('navigator.clipboard.writeText'))}
// The first response must show the correct checkout state, even on a cached collection.
for(const slug of ['', 'chairs']){
 for(const open of [true,false,true]){
  const html=storefront(slug,null,open);
  const status=open?'Secure Stripe checkout · instant digital delivery.':'Checkout is temporarily closed.';
  assert(html.includes('<div id="demoBanner" class="demo-banner">'+status+'</div>'));
 }
}
// Measure decoded text, including the brand, and reject collisions at release.
const titleOwners=new Map();
function checkTitle(html,route){
 const tags=[...html.split('<body',1)[0].matchAll(/<title>([^<]*)<\/title>/g)];
 assert.equal(tags.length,1,route);
 const title=tags[0][1].replace(/&(?:amp|lt|gt|quot|#39);/g,s=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'"}[s])).replace(/\s+/g,' ').trim();
 const n=titleLength(title);
 assert(n>=30&&n<=60,'[c_title] '+route+' ('+n+'): '+title);
 assert(!titleOwners.has(title),'[c_title] Duplicate title on '+route+' and '+titleOwners.get(title));
 titleOwners.set(title,route);
}
{
 const warnings=[];
 const sample=productPageTitles({id:'test-long',category:'Furniture',name:'Walnut Dining Table with Eight Matching Chairs'},s=>warnings.push(s));
 assert.equal(warnings.length,1);
 assert(warnings[0].includes('test-long'));
 assert(titleLength(sample.title)<=60&&titleLength(sample.listingTitle)<=60);
 for(const [category,name] of [['Furniture','Walnut Dining Table with Four Chairs'],['Wallpaper','Walnut and Maple Wallpaper']]){
  const pair=productPageTitles({id:'test-boundary',category,name});
  assert.notEqual(pair.title,pair.listingTitle);
  for(const value of [pair.title,pair.listingTitle])assert(titleLength(value)>=30&&titleLength(value)<=60);
 }
 assert.equal(sample.heading,'Walnut Dining Table with Eight Matching Chairs 3D Model');
}
checkTitle(testHomeHtml,'/');
for(const group of seoCollections)checkTitle(storefront(group.path.slice(1)),group.path);
for(const group of seoGroups)checkTitle(seoCategoryPage(group),group.path);
for(const g of resources.pages){
 const html=resourcePage(g);
 checkTitle(html,g.path);
 assert(testHomeHtml.includes('href="'+g.path+'"'));
 assert(seoSitemap().includes(storeDomain+g.path+'</loc>'));
 assertOpeningDefinition(g.path,html);
 if(!g.body){
  assert(!html.includes('class="dr-product"'));
  continue;
 }
 for(const [,id] of g.body.matchAll(/href="\/products\/([a-z0-9-]+)"/g)){
  const p=seoById.get(id);
  assert(p,'Missing article product: '+id);
  assert(html.includes('href="'+productPath(p)+'"'));
  assert(html.includes('<template id="dr-'+id+'"'));
  assert(html.includes('href="'+seoEscape(listingPath(p))+'"'));
  assert(html.includes(productSpecs(p)));
 }
 for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new (require('node:vm').Script)(script);
}
for(const guide of [comparison,comparison.warehouse])checkTitle(seoComparisonPage(guide),guide.path);
checkTitle(licencePage(),licence.path);
checkTitle(changelogPage(),changelog.path);
assert(testHomeHtml.includes('3D Models, CAD &amp; Set Design Assets'));
assert(testHomeHtml.includes('href="/landscape-design-assets"'));
assert(testChairsHtml.includes('href="/products/amish-shaker-chair"'));
assert(testSofasHtml.includes('href="/products/cognac-tufted-mid-century-sofa"'));
assert(seoSitemap().includes(storeDomain+'/custom-request</loc>'));
assert(seoSitemap().includes(storeDomain+licence.path+'</loc>'));
assert(seoSitemap().includes(storeDomain+changelog.path+'</loc>'));
assert(analyticsScript().includes(JSON.stringify(changelog.path)));
assert(testHomeHtml.includes('id="count" aria-live="polite">'+homeGroups.length+' collections</span>'));
assert(testHomeHtml.includes(importPromise)&&testHomeHtml.includes(licenceLink));
assert(!testHomeHtml.includes('shop-counts')&&!testChairsHtml.includes('id="shop-counts"'));
assert.equal(testHomeHtml.split('<!--delivery-total-->').length,2);
assert.equal(testHomeHtml.split('id="armchair-download"').length,2);
assert(testHomeHtml.includes('href="'+armchairPath+'" download="'+armchairName+'"'));
assert(testHomeHtml.includes('href="#try-armchair"')&&testHomeHtml.includes('Individual furniture packs from <strong>$2.99</strong>'));
assert(testHomeHtml.includes("const productCards=list.map(")&&testHomeHtml.includes("$('featured-products').innerHTML=browsing?productCards:''"));
let previous=-1;
for(const marker of ['id="shop"','id="products"','id="try-armchair"','id="reading-room"','id="bundles"','id="featured"','id="dr-title"','id="about"','id="faq"']){
 const index=testHomeHtml.indexOf(marker);
 assert(index>previous,'Missing or misplaced '+marker);
 previous=index;
}
for(const {id,items} of homeGroups){
 assert(collectionCards([{id,items}]).includes('<span>'+items.length+' '));
 assert.equal(items.length,publicListings.filter(p=>inCollection(p,id)).length);
}
const hasShopFooter=html=>html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)?.[0].includes(footerLinks);
for(const html of [licencePage(),seoComparisonPage(),...seoGroups.map(seoCategoryPage)])assert(hasShopFooter(html));
for(const group of seoCollections)assert(seoDirectory('').includes('href="'+group.path+'"'));
assert(seoRobots().includes('Sitemap: '+storeDomain+'/sitemap.xml'));
const readSchema=html=>[...html.slice(0,html.indexOf('</head>')).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
function assertHomeNav(html){
 const header=html.match(/<header>[\s\S]*?<\/header>/)?.[0]||'';
 assert(header.includes('class="brand"'));
 assert.equal(header.split(homeLink).length,2,'Expected a single Home button alongside the logo');
}
function assertOpeningDefinition(route,html){
 const expected=openingParagraphs.get(route);
 assert(expected,route+' is missing from the opening definition checks');
 assert.equal(definitions.firstParagraph(route,html),expected,route+' changed its first paragraph');
}
assertOpeningDefinition('/',testHomeHtml);
assertOpeningDefinition(changelog.path,changelogPage());
for(const guide of [comparison,comparison.warehouse])assertOpeningDefinition(guide.path,seoComparisonPage(guide));
for(const group of seoGroups)assertOpeningDefinition(group.path,seoCategoryPage(group));
assertHomeNav(licencePage());
assertHomeNav(seoComparisonPage());
const hasCompareNav=html=>html.slice(0,html.indexOf('</header>')).includes(compareLink);
for(const html of [testHomeHtml,...seoCollections.map(c=>storefront(c.path.slice(1))),...seoGroups.map(seoCategoryPage)]){
 assertHomeNav(html);
 assert(hasShopFooter(html));
 assert(hasCompareNav(html));
 if(html.includes('id="modal"'))assert(html.includes(homeLink+'<div id="modalContent">'));
}
const homeHero=testHomeHtml.match(/<section class="hero">[\s\S]*?<\/section>/)[0];
const heroLinks=homeHero.match(/<div class="hero-links">([\s\S]*?)<\/div>/)[1];
assert.deepEqual([...heroLinks.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]),['#shop','#try-armchair','/custom-request']);
assert(heroLinks.includes('Shop Collections')&&heroLinks.includes('Try a Free Sample')&&heroLinks.includes('Request a Custom Item'));
const categoryNav=homeHero.match(/<nav class="hero-categories"[^>]*>([\s\S]*?)<\/nav>/)[1];
assert.deepEqual([...categoryNav.matchAll(/<a href="([^"]+)">/g)].map(m=>m[1]),seoCollections.map(c=>c.path));
for(const {path,heading} of seoCollections){
 assert(categoryNav.includes(seoEscape(heading)+'</a>'));
 assert(!storefront(path.slice(1)).includes('class="hero-categories"'));
}
for(const href of ['#shop','#bundles','/custom-request'])assert(homeHero.includes('href="'+href+'"'));
for(const guide of [comparison,comparison.warehouse]){
 assert(seoDirectory('').includes('href="'+guide.path+'"'));
 assert(seoSitemap().includes('<loc>'+storeDomain+guide.path+'</loc>'));
 assert(analyticsScript().includes(JSON.stringify(guide.path)));
}
const homeBlocks=readSchema(testHomeHtml);
assert.deepEqual(homeBlocks.map(x=>x['@type']),['WebSite','Organization','FAQPage']);
const [site,org,faq]=homeBlocks;
assert.equal(faq['@context'],'https://schema.org');
assert.equal(faq.mainEntity.length,6);
assert(testHomeHtml.includes(faqSection+'</main>'+feedbackInvite));
const faqRows=[...faqSection.matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/g)];
assert.equal(faqRows.length,faq.mainEntity.length);
for(const [i,q] of faq.mainEntity.entries()){
 assert.equal(q['@type'],'Question');
 assert.equal(q.acceptedAnswer['@type'],'Answer');
 assert.equal(faqRows[i][1],seoEscape(q.name));
 assert.equal(faqRows[i][2].replace(/<\/?a\b[^>]*>/g,''),seoEscape(q.acceptedAnswer.text));
}
assert(faqSection.includes(importPromise)&&faqSection.includes(maxAge/86400+' days after checkout'));
for(const url of [licence.path,'/feedback','/custom-request'])assert(faqSection.includes('href="'+url+'"'));
assert(!testChairsHtml.includes('id="faq"'));
assert(!storefront('',STOCKHOLM.id).includes('id="faq"'));
assert.equal(site.publisher['@id'],org['@id']);
assert.equal(org.name,'Digital Design Supply');
assert.equal(org.logo,storeDomain+'/dds-logo.svg');
assert(org.sameAs.length>0&&org.sameAs.every(url=>new URL(url).protocol==='https:'));
const [policyOrg]=readSchema(licencePage());
assert.equal(policyOrg['@type'],'Organization');
assert.equal(policyOrg['@id'],org['@id']);
const policyUrl=storeDomain+licence.path;
assert.deepEqual(policyOrg.hasMerchantReturnPolicy,{
 '@type':'MerchantReturnPolicy','@id':policyUrl+'#refunds',merchantReturnLink:policyUrl
});
const collectionProducts=new Map();
for(const group of seoCollections){
 const [siteBlock,...products]=readSchema(storefront(group.path.slice(1),null,true));
 assert.deepEqual(siteBlock,website);
 const listed=publicListings.filter(group.filter);
 assert.deepEqual(products.map(p=>p.sku),listed.map(p=>p.id),group.path);
 for(const product of products)collectionProducts.set(product.sku,product);
}
assert.deepEqual(readSchema(storefront('chairs','marble')),[]);
for(const p of publicListings){
 const page=seoProductPage(p,true),url=storeDomain+productPath(p);
 assertHomeNav(page);
 assert(hasCompareNav(page));
 assert(page.includes('href="'+url+'"'));
 assert(seoSitemap().includes(url));
 const shared=storefront(shopCollection(p),p.id,true);
 assert.doesNotMatch(page,retiredOffer);
 assert.doesNotMatch(shared,retiredOffer);
 checkTitle(page,productPath(p));
 checkTitle(shared,listingPath(p));
 assert(shared.includes('<link rel="canonical" href="'+url+'">'));
 const blocks=readSchema(page);
 assert.deepEqual(blocks.map(x=>x['@type']),['Product','BreadcrumbList']);
 const [product]=blocks;
 assert.deepEqual(readSchema(shared),[product],p.id);
 if(shopCollection(p)&&p.kind!=='bundle')assert.deepEqual(collectionProducts.get(p.id),product,p.id);
 assert.equal(product.url,url);
 assert.equal(product.name,p.name);
 const card=fileCards[p.id];
 assert(card.includes('class="card-files"'),p.id);
 assert(card.endsWith('</ul>'+licenceLink),p.id);
 assert(page.includes('</dl>'+licenceLink)&&hasShopFooter(page),p.id);
 assert(seoCards([p]).includes('</a>'+card+'</li>'),p.id);
 assert(product.additionalProperty.every(({value})=>card.includes(value)),p.id);
 if(downloadDetails[p.id]?.skp){
  assert(card.includes('SKP '+downloadDetails[p.id].skp),p.id);
  assert(card.includes('OBJ + MTL'),p.id);
  assert(card.includes('PNG')&&/front/i.test(card),p.id);
 }
 const {intro}=productSpecs(p,'data');
 assertOpeningDefinition(productPath(p),page);
 assert(productSpecs(p).includes('<p>'+seoEscape(intro)+'</p>'),p.id);
 assert(product.description.startsWith(intro),p.id);
 assert.equal(product.offers['@type'],'Offer');
 assert.equal(product.offers.url,url);
 assert.equal(product.offers.price,p.price);
 assert.equal(product.offers.priceCurrency,'USD');
 assert.equal(product.offers.seller['@id'],org['@id']);
 assert.deepEqual(product.offers.hasMerchantReturnPolicy,{'@id':policyOrg.hasMerchantReturnPolicy['@id']},p.id);
 assert.equal(product.offers.availableDeliveryMethod,'http://purl.org/goodrelations/v1#DeliveryModeDirectDownload',p.id);
 assert(!('shippingDetails' in product.offers),p.id);
 assert(!('review' in product)&&!('aggregateRating' in product),p.id);
 const formats=product.additionalProperty.map(row=>row.value);
 assert(formats.length>0&&new Set(formats).size===formats.length,p.id);
 assert(product.description.slice(intro.length).includes(formatList.format(formats)),p.id);
 if(p.id==='spool-201-202-outdoor-set')assert.deepEqual(formats,['SKP','BLEND','FBX','OBJ','MTL','GLB','DXF','PNG','STL','3MF']);
 if(p.id==='amish-shaker-chair')assert(!formats.includes('DXF'));
 if(p.id==='floral-archive')assert.deepEqual(formats,['PNG','SVG']);
 if(p.id==='gold'){
  assert.deepEqual(formats,['SVG','TXT']);
  assert(page.includes('<h1>Gold Acanthus Ornaments – SVG Vector Artwork</h1>'));
  assert(page.includes('<title>Gold Acanthus Ornaments – SVG | Digital Design Supply</title>'));
 }
}
assert(!seoSitemap().includes('/products/marble'));
assert(seoCategoryPage(seoGroups[2]).includes('Antique Bronze Patio'));
assert(!seoCategoryPage(seoGroups[2]).includes('Black Quilted Executive Chair'));

assert(testHomeHtml.includes('class="dds-film"'));
for(const page of [testChairsHtml,testSofasHtml,testTablesHtml])assert(!page.includes('class="dds-film"'));
assert(testHomeHtml.includes('From first concept <em>to final drawing.</em>'));
assert(testHomeHtml.includes('id="reading-room" aria-labelledby="study-title"'));
assert(testHomeHtml.includes('One asset. Every stage of design.'));
assert(testHomeHtml.includes('href="#reading-room"'));
const about=testHomeHtml.split('id="about"')[1].split('</section>')[0];
const readingRoom=testHomeHtml.split('id="reading-room"')[1].split('</article>')[0];
assert(!about.includes('id="reading-room"')&&readingRoom.includes('data-open="'+CHESTNUT_ARMCHAIR.id+'"'));
assert.equal((readingRoom.match(/class="study-image"/g)||[]).length,4);
assert(!testChairsHtml.includes('id="reading-room"'));
assert(about.endsWith(studioNote+'</div></div>'));
assert(footerLinks.includes('href="/#studio"')&&studioNote.includes('id="studio"'));
assert(studioNote.includes('</p>\n <div class="studio-profiles"'));
assert.deepEqual([...studioNote.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(m=>[m[2],m[1]]),
 ['Instagram','Pinterest','X'].map((label,i)=>[label,org.sameAs[i]]));
assert(!testChairsHtml.includes('class="studio-note"'));
assert(footerLinks.includes('Designed and maintained by the Digital Design Supply studio'));
for(const invalid of [0,-1,NaN,1.5,'5',null])assert(!promo.withDeliveries(testHomeHtml,invalid).includes('class="shop-deliveries"'));
assert(promo.withDeliveries(testHomeHtml,2435).includes('2,435 downloads delivered</strong>'));
assert(promo.withDeliveries(testHomeHtml,1).includes('1 download delivered</strong>'));
assert(!about.includes('<!--delivery-total-->'));
assert(!testHomeHtml.includes('id="period-note"'));
const homeCards=JSON.parse(testHomeHtml.match(/const fileCards=(.*);/)[1]);
assert(homeCards[GOOSENECK_SCONCE.id].includes('10.25″ D') && homeCards[GOOSENECK_SCONCE.id].includes('319660644'));
assert(homeCards[WHITE_LANTERN.id].includes('9″ D (estimated)') && homeCards[WHITE_LANTERN.id].includes('202051444'));
assert(homeCards[BELL_SCONCE.id].includes('12″ D') && homeCards[BELL_SCONCE.id].includes('333291277'));
assert(homeCards[MISSION_SCONCE.id].includes('10.625″ H') && homeCards[MISSION_SCONCE.id].includes('338835424'));
assert(homeCards[CERAMIC_PENDANT.id].includes('1,600 mm drop') && homeCards[CERAMIC_PENDANT.id].includes('90596784'));
assert.equal(homeCards[STOCKHOLM.id],modelSource(STOCKHOLM)+fileCards[STOCKHOLM.id]);
assert(homeCards[STOCKHOLM.id].includes('500 or 800 mm drop')&&homeCards[STOCKHOLM.id].includes('20585958'));
assert(homeCards[STOCKHOLM.id].includes('SKP 2017') && !homeCards[STOCKHOLM.id].includes('textures'));
assert.equal(homeCards[LAUTERS.id],modelSource(LAUTERS)+fileCards[LAUTERS.id]);
assert(homeCards[LAUTERS.id].includes('1190 or 1510 mm H')&&homeCards[LAUTERS.id].includes('00405048'));
assert(homeCards[LAUTERS.id].includes('JPG and PNG textures'));
assert.equal(homeCards[FORSA.id],modelSource(FORSA)+fileCards[FORSA.id]);
assert(homeCards[FORSA.id].includes('19.15″ H')&&homeCards[FORSA.id].includes('60146764'));
assert.equal(homeCards[GULLSUDARE.id],modelSource(GULLSUDARE)+fileCards[GULLSUDARE.id]);
assert(homeCards[GULLSUDARE.id].includes('700 × 664.6 mm')&&homeCards[GULLSUDARE.id].includes('80583616'));
const lightingIds=publicListings.filter(p=>p.category==='Lighting'&&p.kind!=='bundle').map(p=>p.id).sort();
assert.equal(homeCards[MANGO_CONSOLE.id],modelSource(MANGO_CONSOLE)+fileCards[MANGO_CONSOLE.id]);
assert.equal(homeCards[WAVE_CREDENZA.id],modelSource(WAVE_CREDENZA)+fileCards[WAVE_CREDENZA.id]);
assert.equal(homeCards[WALNUT_DIVIDER.id],modelSource(WALNUT_DIVIDER)+fileCards[WALNUT_DIVIDER.id]);
assert.equal(homeCards[STEEL_PINE_BOOKCASE.id],modelSource(STEEL_PINE_BOOKCASE)+fileCards[STEEL_PINE_BOOKCASE.id]);
assert.equal(homeCards[CREAM_CHAISE.id],modelSource(CREAM_CHAISE)+fileCards[CREAM_CHAISE.id]);
assert.equal(homeCards[HONEY_ACACIA.id],modelSource(HONEY_ACACIA)+fileCards[HONEY_ACACIA.id]);
assert.equal(homeCards[STEEL_PINE_MEDIA.id],modelSource(STEEL_PINE_MEDIA)+fileCards[STEEL_PINE_MEDIA.id]);
assert.equal(homeCards[STEEL_PINE_SET.id],modelSource(STEEL_PINE_SET)+fileCards[STEEL_PINE_SET.id]);
assert.equal(homeCards[NARROW_STEEL_PINE_BOOKCASE.id],modelSource(NARROW_STEEL_PINE_BOOKCASE)+fileCards[NARROW_STEEL_PINE_BOOKCASE.id]);
assert.equal(homeCards[PINE_CONSOLE.id],modelSource(PINE_CONSOLE)+fileCards[PINE_CONSOLE.id]);
assert.equal(homeCards[CARAMEL_CLUB.id],modelSource(CARAMEL_CLUB)+fileCards[CARAMEL_CLUB.id]);
assert.equal(homeCards[GREEN_BARREL.id],modelSource(GREEN_BARREL)+fileCards[GREEN_BARREL.id]);
assert.equal(homeCards[HIGH_BACK_SWIVEL.id],modelSource(HIGH_BACK_SWIVEL)+fileCards[HIGH_BACK_SWIVEL.id]);
assert.equal(homeCards[BLACK_MESH_CHAIR.id],modelSource(BLACK_MESH_CHAIR)+fileCards[BLACK_MESH_CHAIR.id]);
assert.equal(homeCards[PINE_BEDSIDE.id],modelSource(PINE_BEDSIDE)+fileCards[PINE_BEDSIDE.id]);
assert.equal(homeCards[OVAL_VANITY.id],modelSource(OVAL_VANITY)+fileCards[OVAL_VANITY.id]);
assert.equal(homeCards[OAK_CONSOLE.id],modelSource(OAK_CONSOLE)+fileCards[OAK_CONSOLE.id]);
assert.deepEqual(Object.keys(homeCards).filter(id=>homeCards[id].includes('model-source')).sort(),[...lightingIds,CARAMEL_CLUB.id,GREEN_BARREL.id,HIGH_BACK_SWIVEL.id,BLACK_MESH_CHAIR.id,MANGO_CONSOLE.id,STEEL_PINE_MEDIA.id,CREAM_CHAISE.id,HONEY_ACACIA.id,STEEL_PINE_SET.id,WAVE_CREDENZA.id,WALNUT_DIVIDER.id,STEEL_PINE_BOOKCASE.id,NARROW_STEEL_PINE_BOOKCASE.id,PINE_CONSOLE.id,PINE_BEDSIDE.id,OVAL_VANITY.id,OAK_CONSOLE.id].sort());
for(const {path,filter} of seoCollections){
 const html=storefront(path.slice(1));
 assertOpeningDefinition(path,html);
 assert.equal(html.split(armchairOffer).length,2);
 assert(html.indexOf(armchairOffer)<html.indexOf('<div class="filters"'));
 assert(html.includes('<p class="collection-intro"><strong>'+importPromise+'</strong> We tested FBX and OBJ imports in Blender 4.3. '+licenceLink+'</p>'));
 assert.match(html,/<select id="era" aria-describedby="period-note"[^>]*>.*?<\/select><\/div><p id="period-note">/);
 assert.equal(html.split('id="period-note"').length,2);
 const cards=JSON.parse(html.match(/const fileCards=(.*);/)[1]);
 for(const p of publicListings.filter(filter)){
  const spec=productSpecs(p,'data'),card=cards[p.id];
  assert(card.endsWith(fileCards[p.id]),p.id);
  if(p.id==='gold'){assert(!card.includes('model-source'));continue}
  assert(card.includes('<b>Source</b> '),p.id);
  if(spec.size)assert(card.includes(esc(spec.size.replace(/^Approx\. /,''))),p.id);
  if(spec.reference)assert(card.includes('href="'+esc(spec.reference)+'"'),p.id);
 }
 if(path==='/sofas'){
  // Dimensions of the assembled SKP files, in inches, rounded for the storefront.
  for(const [listing,size] of [
   [BLUE_CHAISE,'64.43″ L × 24.5″ W × 33.54″ H'],
   [SECTIONAL_LISTING,'132″ W × 103.2″ D × 42″ H · 21″ seat height'],
   [SPOOL202,'71.7″ W × 38.2″ D × 34.5″ H with pillows · 31.1″ to top of webbing · 30.2″ to top of steel frame · 15″ seat height']
  ]){
   assert(cards[listing.id].includes('<b>Model size</b> '+size+'<br>'),listing.id);
   assert(productSpecs(listing).includes('<dt>Model size</dt><dd>'+size+'</dd>'),listing.id);
   assert(listing.desc.includes(size.split(' · ')[0]),listing.id);
  }
  assert(SPOOL202.desc.includes(productSpecs(SPOOL202,'data').size));
 }
 if(path==='/chairs'){
  assert(html.includes('Victorian and Shaker chairs from reference photos. Both cards show estimated dimensions.'));
  assert(cards[CHAIR_LISTING.id].includes('<b>Estimated size</b> 18.1″ W × 20.1″ D × 43.1″ H'));
  assert(cards[CANE_LISTING.id].includes('<b>Estimated size</b> 26.3″ W × 27.4″ D × 41″ H'));
  assert(cards[CANE_LISTING.id].includes('Reference photo and CAD elevations'));
 }else assert(html.includes('Each model card lists its source and dimensions.'));
 assert(!html.includes('See each product for its complete list of included formats.'));
 assert(html.includes('${fileCards[p.id]||""}<div class="card-actions">'));
}
assert(testHomeHtml.includes('<article class="bundle" data-bundle="${esc(p.id)}"><div class="bundle-title">'));
 assert(testHomeHtml.includes('<details class="bundle-files"><summary>Included files and views</summary><p>${esc('));
assert(!testHomeHtml.includes('where listed, CAD drawings'));
assert.match(fileCards['amish-shaker-chair'],/woven seat detail/);
assert.doesNotMatch(fileCards['amish-shaker-chair'],/DXF|STL|3MF/);
assert.match(fileCards['cherry-slat-bookcase'],/DXF only<\/b> Bottom view/);
assert.match(fileCards['spool-201-202-outdoor-set'],/isometric/);
assert.doesNotMatch(fileCards.gold,/PNG|DXF|SKP/);
assert(!testChairsHtml.includes('aria-label="The complete design workflow"'));
assert(!testSofasHtml.includes('aria-label="The complete design workflow"'));
// Test every published item instead of checking hardcoded detail calls.
for(const item of storefrontCatalog){
 const url=storeDomain+'/'+shopCollection(item)+'?product='+item.id;
 assert.equal(testHomeHtml.includes('"url":"'+url+'"'),!!item.active);
 if(item.active){
  const head=sharing.decorate('<title>List</title><meta name="description" content="">',item.id);
  assert(head.includes('<meta property="og:url" content="'+url+'">'));
  assert(head.includes('<link rel="canonical" href="'+url+'">'));
 }
}
assert.equal(testHomeHtml.split('data-share="${esc(p.id)}"').length-1,3);
assert(testHomeHtml.includes('if (shareLinks.has(incoming)) detail(incoming)'));
assert(testHomeHtml.includes('const outbound='));

for(const current of [storeDomain,previousStore]){
 const req={method:'GET',headers:{host:new URL(current).host,origin:current}};
 assert(sameStoreOrigin(req,storeDomain));
 assert(!sameStoreOrigin({...req,headers:{...req.headers,origin:'https://example.org'}},storeDomain));
 assert(!sameStoreOrigin({...req,headers:{...req.headers,host:'example.org'}},storeDomain));
 const cart=checkoutForm('test',itemsFor([BENTWOOD_LISTING.id]),current);
 assert.equal(cart.get('branding_settings[display_name]'),'Digital Design Supply');
 assert.equal(cart.get('success_url'),current+'/checkout/return?session_id={CHECKOUT_SESSION_ID}');
 assert.equal(cart.get('cancel_url'),current+'/');
 const visit=new URL(current+'/chairs?product=test');
 assert.equal(storefrontRedirect(req,visit,storeDomain),current===previousStore?storeDomain+'/chairs?product=test':undefined);
 assert.equal(storefrontRedirect(req,visit,previousStore),undefined);
 assert.equal(storefrontRedirect({...req,method:'POST'},visit,storeDomain),undefined);
 for(const route of ['/recover','/download','/checkout/return','/webhooks/stripe','/healthz']){
  assert.equal(storefrontRedirect(req,new URL(current+route),storeDomain),undefined);
 }
}
assert.equal(customerFilename({filename:'Moody Deep Teal Marbled Texture.png'}),'Digital_Design_Supply_Moody_Deep_Teal_Marbled_Texture.png');assert(previewSvg('data:image/png;base64,AAAA',BRANDED_PREVIEW.london).includes('DIGITAL DESIGN SUPPLY | HISTORIC LONDON STOREFRONTS'));const browser='a'.repeat(64),id='cs_live_mock123',items=itemsFor(['floral','metal-bundle']),amount=total(items),s={id,created:Math.floor(Date.now()/1000),livemode:true,mode:'payment',metadata:{store:'stagefold-production-v2',browser:hash(browser),items:items.map(p=>p.id).join(',')},status:'complete',payment_status:'paid',amount_total:amount,currency:'usd',payment_intent:{status:'succeeded',amount_received:amount,currency:'usd',latest_charge:{paid:true,refunded:false,amount_refunded:0,disputed:false}}},lines={has_more:false,data:items.map(p=>({price:{id:p.price},quantity:1,amount_total:p.amount}))};
const exp=Math.floor(Date.now()/1000)+3600,token=signRecovery(id,exp);assert.equal(recoveryId(token),id);assert.equal(recoveryId(token.slice(0,-1)+(token.endsWith('a')?'b':'a')),null);assert.equal(recoveryId(signRecovery(id,exp-7200)),null);const raw=Buffer.from('{"test":true}'),ts=Math.floor(Date.now()/1000),sig=crypto.createHmac('sha256','test-secret').update(ts+'.').update(raw).digest('hex');assert(webhookValid(raw,'t='+ts+',v1='+sig,'test-secret'));assert(!webhookValid(Buffer.from('changed'),'t='+ts+',v1='+sig,'test-secret'));assert.equal(Object.keys(PRODUCTS).length,110);assert.equal(uniqueFiles(Object.values(PRODUCTS)).length,112);assert.equal(PRODUCTS['floral-archive'].files.length,12);assert.equal(PRODUCTS['floral-archive'].amount,900);assert.equal(FLORAL_ARCHIVE_LISTING.price*100,900);assert(testHomeHtml.includes('The Floral Archive'));assert(!testHomeHtml.includes('id="heroArt"'));assert(!testHomeHtml.includes("$('heroArt')"));assert(testHomeHtml.includes('id="products"'));assert(testHomeHtml.includes('Click to enlarge preview'));assert(testHomeHtml.includes('sf-viewer'));assert(testHomeHtml.includes('${productSpecs(p)}'));assert(testHomeHtml.includes('class="file-specs"'));assert.equal(uniqueFiles(items).length,6);assert(paid(s,lines,browser));assert(!paid(s,lines,'b'.repeat(64)));assert(!paid({...s,payment_status:'unpaid'},lines,browser));assert(!paid({...s,livemode:false},lines,browser));assert(!paid({...s,amount_total:1},lines,browser));assert(!paid({...s,created:s.created-maxAge-1},lines,browser));assert(!paid({...s,payment_intent:{...s.payment_intent,latest_charge:{...s.payment_intent.latest_charge,refunded:true}}},lines,browser));assert(!paid(s,{...lines,data:[{...lines.data[0],price:{id:'wrong'}},lines.data[1]]},browser));
assert(validCart({ids:[CHAIR_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([CHAIR_LISTING.id])),Math.round(CHAIR_LISTING.price*100));
assert(validCart({ids:[WINGBACK_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([WINGBACK_LISTING.id])),299);
assert(testHomeHtml.includes(WINGBACK_LISTING.name));
assert.equal(checkoutForm(browser,itemsFor([WINGBACK_LISTING.id])).get('line_items[0][price]'),PRODUCTS[WINGBACK_LISTING.id].price);
const chairs=[CARAMEL_CLUB,GREEN_BARREL,HIGH_BACK_SWIVEL,BLACK_MESH_CHAIR,CHESTNUT_ARMCHAIR,BONDHOLMEN_ARMCHAIR,ASH_PADDED_CHAIR,CURVED_ASH_CHAIR,WOVEN_RATTAN_ARMCHAIR,ACACIA_RECLINER,SPOOL201,PATIO_CHAIR,CARAMEL_LISTING,EXECUTIVE_LISTING,BENTWOOD_LISTING,CLUB_LISTING,CANE_LISTING,WINGBACK_LISTING,CHAIR_LISTING];
const sofas=[CEMENT_62,CEMENT_73,CEMENT_83,CEMENT_93,CEMENT_105,BONDHOLMEN_LOVESEAT,ROUND_ARM_SOFA,CREAM_CHAISE,LOW_ARM_SECTIONAL,BLUE_CHAISE,CHESTNUT_LOVESEAT,CHESTNUT_SOFA,SPOOL202,FLOWS,SECTIONAL_LISTING,TUFTED_LISTING,SOFA_LISTING];
assert(testHomeHtml.includes(independentNotice));
for(const html of [template,testHomeHtml,...seoCollections.map(c=>storefront(c.path.slice(1))),
 ...seoGroups.map(seoCategoryPage),seoComparisonPage(),seoComparisonPage(comparison.warehouse),
 licencePage(),changelogPage(),require('./custom.cjs').form,analyticsScript(),llmsText(),seoSitemap()]){
 assert.doesNotMatch(html,retiredOffer);
}
assert(testHomeHtml.includes('Our furniture packs include 3D models and transparent PNG views.'));
assert.equal(localCards.size,216);
assert.equal(shopCollection(BONDHOLMEN_LOVESEAT),'sofas');
assert.equal(productRoom(BONDHOLMEN_LOVESEAT),'Outdoor');
assert(!testHomeHtml.includes(PRODUCTS[BONDHOLMEN_LOVESEAT.id].files[0].file));
assert.equal(seoImage(BONDHOLMEN_LOVESEAT),'/social/'+BONDHOLMEN_LOVESEAT.id+'.jpg');
const diamondBackLoveseatSession={...s,amount_total:299,metadata:{...s.metadata,items:BONDHOLMEN_LOVESEAT.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(diamondBackLoveseatSession,{has_more:false,data:[{price:{id:PRODUCTS[BONDHOLMEN_LOVESEAT.id].price},quantity:1,amount_total:299}]},browser));
assert.equal(total(itemsFor([BONDHOLMEN_LOVESEAT.id])),299);
assert.equal(checkoutForm(browser,itemsFor([BONDHOLMEN_LOVESEAT.id])).get('line_items[0][price]'),PRODUCTS[BONDHOLMEN_LOVESEAT.id].price);
assert(productSpecs(BONDHOLMEN_LOVESEAT).includes('80558184'));
assert.deepEqual(includedFormats(productSpecs(BONDHOLMEN_LOVESEAT,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+BONDHOLMEN_LOVESEAT.id+'-'+key+'.jpg'));
assert(tileAssets.has(SOFA_COLLECTION_CROPS[BONDHOLMEN_LOVESEAT.id].tile));
assert.equal(shopCollection(BONDHOLMEN_ARMCHAIR),'chairs');
assert.equal(productRoom(BONDHOLMEN_ARMCHAIR),'Outdoor');
assert.equal(total(itemsFor([BONDHOLMEN_ARMCHAIR.id])),299);
assert.equal(checkoutForm(browser,itemsFor([BONDHOLMEN_ARMCHAIR.id])).get('line_items[0][price]'),PRODUCTS[BONDHOLMEN_ARMCHAIR.id].price);
assert(!testHomeHtml.includes(PRODUCTS[BONDHOLMEN_ARMCHAIR.id].files[0].file));
assert(productSpecs(BONDHOLMEN_ARMCHAIR).includes('30558172'));
assert.deepEqual(includedFormats(productSpecs(BONDHOLMEN_ARMCHAIR,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG']);
assert.equal(seoImage(BONDHOLMEN_ARMCHAIR),'/social/'+BONDHOLMEN_ARMCHAIR.id+'.jpg');
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+BONDHOLMEN_ARMCHAIR.id+'-'+key+'.jpg'));
assert.equal(tileVariants.get(BONDHOLMEN_ARMCHAIR.id).length,4);
const diamondArmchairSession={...s,amount_total:299,metadata:{...s.metadata,items:BONDHOLMEN_ARMCHAIR.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(diamondArmchairSession,{has_more:false,data:[{price:{id:PRODUCTS[BONDHOLMEN_ARMCHAIR.id].price},quantity:1,amount_total:299}]},browser));
assert.equal(shopCollection(EUCALYPTUS_TABLE),'tables');
assert.equal(productRoom(EUCALYPTUS_TABLE),'Outdoor');
assert.equal(total(itemsFor([EUCALYPTUS_TABLE.id])),299);
assert.equal(checkoutForm(browser,itemsFor([EUCALYPTUS_TABLE.id])).get('line_items[0][price]'),PRODUCTS[EUCALYPTUS_TABLE.id].price);
assert(!testHomeHtml.includes(PRODUCTS[EUCALYPTUS_TABLE.id].files[0].file));
assert(productSpecs(EUCALYPTUS_TABLE).includes('50558190'));
assert.deepEqual(includedFormats(productSpecs(EUCALYPTUS_TABLE,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG']);
assert.equal(seoImage(EUCALYPTUS_TABLE),'/social/'+EUCALYPTUS_TABLE.id+'.jpg');
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+EUCALYPTUS_TABLE.id+'-'+key+'.jpg'));
assert.equal(tileVariants.get(EUCALYPTUS_TABLE.id).length,4);
const slattedTableSession={...s,amount_total:299,metadata:{...s.metadata,items:EUCALYPTUS_TABLE.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(slattedTableSession,{has_more:false,data:[{price:{id:PRODUCTS[EUCALYPTUS_TABLE.id].price},quantity:1,amount_total:299}]},browser));
assert.equal(shopCollection(RECTANGULAR_EUCALYPTUS),'tables');
assert.equal(productRoom(RECTANGULAR_EUCALYPTUS),'Outdoor');
assert.equal(total(itemsFor([RECTANGULAR_EUCALYPTUS.id])),299);
assert.equal(checkoutForm(browser,itemsFor([RECTANGULAR_EUCALYPTUS.id])).get('line_items[0][price]'),PRODUCTS[RECTANGULAR_EUCALYPTUS.id].price);
assert(!testHomeHtml.includes(PRODUCTS[RECTANGULAR_EUCALYPTUS.id].files[0].file));
assert(productSpecs(RECTANGULAR_EUCALYPTUS).includes('00558197'));
assert.deepEqual(includedFormats(productSpecs(RECTANGULAR_EUCALYPTUS,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG']);
assert.equal(seoImage(RECTANGULAR_EUCALYPTUS),'/social/'+RECTANGULAR_EUCALYPTUS.id+'.jpg');
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+RECTANGULAR_EUCALYPTUS.id+'-'+key+'.jpg'));
assert.equal(tileVariants.get(RECTANGULAR_EUCALYPTUS.id).length,4);
const rectangularTableSession={...s,amount_total:299,metadata:{...s.metadata,items:RECTANGULAR_EUCALYPTUS.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(rectangularTableSession,{has_more:false,data:[{price:{id:PRODUCTS[RECTANGULAR_EUCALYPTUS.id].price},quantity:1,amount_total:299}]},browser));
{
 const set=CEMENT_SET, items=itemsFor([set.id]), parts=itemsFor(set.members);
 assert.equal(shopCollection(set),'');
 assert.equal(total(items),999);
 assert.equal(total(parts)-total(items),496);
 assert.equal(uniqueFiles(items).length,5);
 assert.deepEqual(uniqueFiles(items),uniqueFiles(parts));
 assert.equal(seoImage(set),previewUrl(set.id,'/social/'+set.id+'.jpg'));
 const addSource=testHomeHtml.slice(testHomeHtml.indexOf('function add(id){'),testHomeHtml.indexOf('function cart(){'));
 const ctx={get:id=>seoById.get(id),bag:[...set.members,SPOOL_SET.id],track(){},render(){},cart(){}};
 const add=require('node:vm').runInNewContext(addSource+';add',ctx);
 add(set.id);
 for(const id of set.members)add(id);
 assert.deepEqual([...ctx.bag],[SPOOL_SET.id,set.id]);
 assert.equal(checkoutForm(browser,items).get('line_items[0][price]'),PRODUCTS[set.id].price);
 assert(validCart({ids:[set.id],requestId:crypto.randomUUID()}));
 assert(validCart({ids:[set.id,EUCALYPTUS_SET.id],requestId:crypto.randomUUID()}));
 for(const part of parts){
  const single=seoById.get(part.id);
  assert.equal(shopCollection(single),'sofas');
  assert.equal(total(itemsFor([part.id])),299);
  assert.equal(checkoutForm(browser,itemsFor([part.id])).get('line_items[0][price]'),part.price);
  assert.equal(tileVariants.get(part.id).length,4);
  for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+part.id+'-'+key+'.jpg'));
  assert(fullSetLinks(single).includes('Buy the full set and save'));
  assert(!validCart({ids:[set.id,part.id],requestId:crypto.randomUUID()}));
  assert(fullSetLinks(seoById.get(part.id)).includes(listingPath(set)));
  assert(modelSource(set).includes(productSpecs(seoById.get(part.id),'data').reference));
  assert(!testHomeHtml.includes(part.files[0].file));
 }
 const session={...s,amount_total:999,metadata:{...s.metadata,items:set.id},payment_intent:{...s.payment_intent,amount_received:999}};
 const lines={has_more:false,data:[{price:{id:PRODUCTS[set.id].price},quantity:1,amount_total:999}]};
 assert(paid(session,lines,browser));
 assert.equal(orderPage({s:session,items}).split("Download file").length-1,5);
 assert(!paid({...session,amount_total:299},lines,browser));
}
{
 const set=ASH_DINING_SET, items=itemsFor([set.id]), parts=itemsFor(set.members);
 assert.equal(shopCollection(set),'');
 assert.equal(total(items),799);
 assert.equal(total(parts)-total(items),397);
 assert.equal(uniqueFiles(items).length,4);
 assert.deepEqual(uniqueFiles(items),uniqueFiles(parts));
 assert.equal(seoImage(set),set.image);
 const addSource=testHomeHtml.slice(testHomeHtml.indexOf('function add(id){'),testHomeHtml.indexOf('function cart(){'));
 const ctx={get:id=>seoById.get(id),bag:[...set.members,SPOOL_SET.id],track(){},render(){},cart(){}};
 const add=require('node:vm').runInNewContext(addSource+';add',ctx);
 add(set.id);
 for(const id of set.members)add(id);
 assert.deepEqual([...ctx.bag],[SPOOL_SET.id,set.id]);
 assert.equal(checkoutForm(browser,items).get('line_items[0][price]'),PRODUCTS[set.id].price);
 assert(validCart({ids:[set.id],requestId:crypto.randomUUID()}));
 assert(validCart({ids:[set.id,EUCALYPTUS_SET.id],requestId:crypto.randomUUID()}));
 for(const part of parts){
  assert(!validCart({ids:[set.id,part.id],requestId:crypto.randomUUID()}));
  assert(fullSetLinks(seoById.get(part.id)).includes(listingPath(set)));
  assert(modelSource(set).includes(productSpecs(seoById.get(part.id),'data').reference));
  assert(!testHomeHtml.includes(part.files[0].file));
 }
 const session={...s,amount_total:799,metadata:{...s.metadata,items:set.id},payment_intent:{...s.payment_intent,amount_received:799}};
 const lines={has_more:false,data:[{price:{id:PRODUCTS[set.id].price},quantity:1,amount_total:799}]};
 assert(paid(session,lines,browser));
 assert.equal(orderPage({s:session,items}).split("Download file").length-1,4);
 assert(!paid({...session,amount_total:299},lines,browser));
}
{
 const set=EUCALYPTUS_SET, items=itemsFor([set.id]), parts=itemsFor(set.members);
 assert.equal(shopCollection(set),'');
 assert(inCollection(set,'outdoor-furniture'));
 assert.equal(outdoorType(set),'Sets');
 assert.equal(total(items),1000);
 assert.equal(total(parts)-total(items),196);
 assert.equal(uniqueFiles(items).length,4);
 assert.deepEqual(uniqueFiles(items),uniqueFiles(parts));
 assert(validCart({ids:[set.id],requestId:crypto.randomUUID()}));
 assert(validCart({ids:[set.id,SPOOL_SET.id],requestId:crypto.randomUUID()}));
 for(const part of parts){
  assert(!validCart({ids:[set.id,part.id],requestId:crypto.randomUUID()}));
  assert(fullSetLinks(seoById.get(part.id)).includes(listingPath(set)));
  assert(modelSource(set).includes(productSpecs(seoById.get(part.id),'data').reference));
  assert(!testHomeHtml.includes(part.files[0].file));
 }
 assert.equal(checkoutForm(browser,items).get('line_items[0][price]'),PRODUCTS[set.id].price);
 assert.deepEqual(includedFormats(productSpecs(set,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG']);
 assert.equal(seoImage(set),'/social/'+set.id+'.jpg');
 for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+set.id+'-'+key+'.jpg'));
 assert.equal(tileVariants.get(set.id).length,4);
 const session={...s,amount_total:1000,metadata:{...s.metadata,items:set.id},payment_intent:{...s.payment_intent,amount_received:1000}};
 assert(paid(session,{has_more:false,data:[{price:{id:PRODUCTS[set.id].price},quantity:1,amount_total:1000}]},browser));
}
assert.equal(shopCollection(ASH_PADDED_CHAIR),'chairs');
assert.equal(productRoom(ASH_PADDED_CHAIR),'Dining');
assert.equal(total(itemsFor([ASH_PADDED_CHAIR.id])),299);
assert.equal(checkoutForm(browser,itemsFor([ASH_PADDED_CHAIR.id])).get('line_items[0][price]'),PRODUCTS[ASH_PADDED_CHAIR.id].price);
assert(!testHomeHtml.includes(PRODUCTS[ASH_PADDED_CHAIR.id].files[0].file));
assert(productSpecs(ASH_PADDED_CHAIR).includes('90561044'));
assert.deepEqual(includedFormats(productSpecs(ASH_PADDED_CHAIR,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DWG','DXF','PNG']);
assert.equal(seoImage(ASH_PADDED_CHAIR),'/social/'+ASH_PADDED_CHAIR.id+'.jpg');
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+ASH_PADDED_CHAIR.id+'-'+key+'.jpg'));
assert.equal(tileVariants.get(ASH_PADDED_CHAIR.id).length,4);
const ashPaddedChairSession={...s,amount_total:299,metadata:{...s.metadata,items:ASH_PADDED_CHAIR.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(ashPaddedChairSession,{has_more:false,data:[{price:{id:PRODUCTS[ASH_PADDED_CHAIR.id].price},quantity:1,amount_total:299}]},browser));
assert.deepEqual(uniqueFiles(itemsFor([ASH_PADDED_CHAIR.id])).map(f=>f.filename),['Upholstered_Ash_Dining_Chair_DDS.zip']);
assert.equal(shopCollection(CARAMEL_CLUB),'chairs');
assert.equal(shopCollection(GREEN_BARREL),'chairs');
assert.equal(shopCollection(HIGH_BACK_SWIVEL),'chairs');
assert.equal(productRoom(HIGH_BACK_SWIVEL),'Office');
assert.equal(total(itemsFor([CARAMEL_CLUB.id])),299);
assert.equal(total(itemsFor([GREEN_BARREL.id])),299);
assert.equal(total(itemsFor([HIGH_BACK_SWIVEL.id])),299);
assert.equal(checkoutForm(browser,itemsFor([CARAMEL_CLUB.id])).get('line_items[0][price]'),PRODUCTS[CARAMEL_CLUB.id].price);
assert.equal(checkoutForm(browser,itemsFor([GREEN_BARREL.id])).get('line_items[0][price]'),PRODUCTS[GREEN_BARREL.id].price);
assert.equal(checkoutForm(browser,itemsFor([HIGH_BACK_SWIVEL.id])).get('line_items[0][price]'),PRODUCTS[HIGH_BACK_SWIVEL.id].price);
assert(productSpecs(HIGH_BACK_SWIVEL).includes('/millberget-swivel-chair-murum-black-00489397/'));
assert.deepEqual(includedFormats(productSpecs(HIGH_BACK_SWIVEL,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG','STL','3MF','TXT']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+HIGH_BACK_SWIVEL.id+'-'+key+'.jpg'));
assert(!testHomeHtml.includes(PRODUCTS[HIGH_BACK_SWIVEL.id].files[0].file));
assert.equal(shopCollection(BLACK_MESH_CHAIR),'chairs');
assert.equal(productRoom(BLACK_MESH_CHAIR),'Office');
assert.equal(total(itemsFor([BLACK_MESH_CHAIR.id])),299);
assert.equal(checkoutForm(browser,itemsFor([BLACK_MESH_CHAIR.id])).get('line_items[0][price]'),PRODUCTS[BLACK_MESH_CHAIR.id].price);
assert(productSpecs(BLACK_MESH_CHAIR).includes('/centerhalv-office-chair-black-10601124/'));
assert.deepEqual(includedFormats(productSpecs(BLACK_MESH_CHAIR,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG','STL','3MF','TXT']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+BLACK_MESH_CHAIR.id+'-'+key+'.jpg'));
assert(!testHomeHtml.includes(PRODUCTS[BLACK_MESH_CHAIR.id].files[0].file));
assert.equal(shopCollection(CURVED_ASH_CHAIR),'chairs');
assert.equal(productRoom(CURVED_ASH_CHAIR),'Dining');
assert.equal(total(itemsFor([CURVED_ASH_CHAIR.id])),299);
assert.equal(checkoutForm(browser,itemsFor([CURVED_ASH_CHAIR.id])).get('line_items[0][price]'),PRODUCTS[CURVED_ASH_CHAIR.id].price);
assert(!testHomeHtml.includes(PRODUCTS[CURVED_ASH_CHAIR.id].files[0].file));
assert(productSpecs(CURVED_ASH_CHAIR).includes('00457235'));
assert.deepEqual(includedFormats(productSpecs(CURVED_ASH_CHAIR,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG']);
assert.equal(seoImage(CURVED_ASH_CHAIR),'/social/'+CURVED_ASH_CHAIR.id+'.jpg');
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+CURVED_ASH_CHAIR.id+'-'+key+'.jpg'));
assert.equal(tileVariants.get(CURVED_ASH_CHAIR.id).length,4);
const curvedAshSession={...s,amount_total:299,metadata:{...s.metadata,items:CURVED_ASH_CHAIR.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(curvedAshSession,{has_more:false,data:[{price:{id:PRODUCTS[CURVED_ASH_CHAIR.id].price},quantity:1,amount_total:299}]},browser));
assert.deepEqual(uniqueFiles(itemsFor([CURVED_ASH_CHAIR.id])).map(f=>f.filename),['Curved_Back_Ash_Dining_Chair_DDS.zip']);
assert.equal(shopCollection(WOVEN_RATTAN_ARMCHAIR),'chairs');
assert(inCollection(WOVEN_RATTAN_ARMCHAIR,'outdoor-furniture'));
assert.equal(outdoorType(WOVEN_RATTAN_ARMCHAIR),'Chairs');
assert.equal(productRoom(WOVEN_RATTAN_ARMCHAIR),'Outdoor');
assert.equal(total(itemsFor([WOVEN_RATTAN_ARMCHAIR.id])),299);
assert.equal(checkoutForm(browser,itemsFor([WOVEN_RATTAN_ARMCHAIR.id])).get('line_items[0][price]'),PRODUCTS[WOVEN_RATTAN_ARMCHAIR.id].price);
assert(!testHomeHtml.includes(PRODUCTS[WOVEN_RATTAN_ARMCHAIR.id].files[0].file));
assert(productSpecs(WOVEN_RATTAN_ARMCHAIR).includes('00608833'));
assert.deepEqual(includedFormats(productSpecs(WOVEN_RATTAN_ARMCHAIR,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DWG','DXF','PNG']);
assert.equal(seoImage(WOVEN_RATTAN_ARMCHAIR),previewUrl(WOVEN_RATTAN_ARMCHAIR.id,'/social/'+WOVEN_RATTAN_ARMCHAIR.id+'.jpg'));
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+WOVEN_RATTAN_ARMCHAIR.id+'-'+key+'.jpg'));
assert.equal(tileVariants.get(WOVEN_RATTAN_ARMCHAIR.id).length,4);
const wovenRattanSession={...s,amount_total:299,metadata:{...s.metadata,items:WOVEN_RATTAN_ARMCHAIR.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(wovenRattanSession,{has_more:false,data:[{price:{id:PRODUCTS[WOVEN_RATTAN_ARMCHAIR.id].price},quantity:1,amount_total:299}]},browser));
assert.equal(shopCollection(ACACIA_RECLINER),'chairs');
assert(inCollection(ACACIA_RECLINER,'outdoor-furniture'));
assert.equal(outdoorType(ACACIA_RECLINER),'Chairs');
assert.equal(productRoom(ACACIA_RECLINER),'Outdoor');
assert.equal(total(itemsFor([ACACIA_RECLINER.id])),299);
assert.equal(checkoutForm(browser,itemsFor([ACACIA_RECLINER.id])).get('line_items[0][price]'),PRODUCTS[ACACIA_RECLINER.id].price);
assert(!testHomeHtml.includes(PRODUCTS[ACACIA_RECLINER.id].files[0].file));
assert(productSpecs(ACACIA_RECLINER).includes('50510301'));
assert.deepEqual(includedFormats(productSpecs(ACACIA_RECLINER,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG']);
assert.equal(seoImage(ACACIA_RECLINER),'/social/'+ACACIA_RECLINER.id+'.jpg');
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+ACACIA_RECLINER.id+'-'+key+'.jpg'));
assert.equal(tileVariants.get(ACACIA_RECLINER.id).length,4);
const acaciaChairSession={...s,amount_total:299,metadata:{...s.metadata,items:ACACIA_RECLINER.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(acaciaChairSession,{has_more:false,data:[{price:{id:PRODUCTS[ACACIA_RECLINER.id].price},quantity:1,amount_total:299}]},browser));
assert.equal(shopCollection(ASH_PENDANT),'light-fixtures');
assert.equal(productRoom(ASH_PENDANT),'Pendant Lamps');
assert.equal(total(itemsFor([ASH_PENDANT.id])),299);
assert.equal(checkoutForm(browser,itemsFor([ASH_PENDANT.id])).get('line_items[0][price]'),PRODUCTS[ASH_PENDANT.id].price);
assert(!testHomeHtml.includes(PRODUCTS[ASH_PENDANT.id].files[0].file));
assert(productSpecs(ASH_PENDANT).includes('10595689'));
assert.deepEqual(includedFormats(productSpecs(ASH_PENDANT,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG']);
assert.equal(seoImage(ASH_PENDANT),'/social/'+ASH_PENDANT.id+'.jpg');
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+ASH_PENDANT.id+'-'+key+'.jpg'));
assert.equal(tileVariants.get(ASH_PENDANT.id).length,4);
const ashLampSession={...s,amount_total:299,metadata:{...s.metadata,items:ASH_PENDANT.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(ashLampSession,{has_more:false,data:[{price:{id:PRODUCTS[ASH_PENDANT.id].price},quantity:1,amount_total:299}]},browser));
assert.equal(shopCollection(MISSION_SCONCE),'light-fixtures');
assert.equal(productRoom(MISSION_SCONCE),'Wall Sconces');
assert.equal(total(itemsFor([MISSION_SCONCE.id])),299);
assert.equal(checkoutForm(browser,itemsFor([MISSION_SCONCE.id])).get('line_items[0][price]'),PRODUCTS[MISSION_SCONCE.id].price);
assert(!testHomeHtml.includes(PRODUCTS[MISSION_SCONCE.id].files[0].file));
assert(productSpecs(MISSION_SCONCE).includes('338835424'));
assert.deepEqual(includedFormats(productSpecs(MISSION_SCONCE,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG']);
assert.equal(seoImage(MISSION_SCONCE),'/social/'+MISSION_SCONCE.id+'.jpg');
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+MISSION_SCONCE.id+'-'+key+'.jpg'));
assert.equal(tileVariants.get(MISSION_SCONCE.id).length,4);
const sconceSession={...s,amount_total:299,metadata:{...s.metadata,items:MISSION_SCONCE.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(sconceSession,{has_more:false,data:[{price:{id:PRODUCTS[MISSION_SCONCE.id].price},quantity:1,amount_total:299}]},browser));
assert.equal(shopCollection(GOOSENECK_SCONCE),'light-fixtures');
assert.equal(productRoom(GOOSENECK_SCONCE),'Wall Sconces');
assert.equal(total(itemsFor([GOOSENECK_SCONCE.id])),299);
assert.equal(checkoutForm(browser,itemsFor([GOOSENECK_SCONCE.id])).get('line_items[0][price]'),PRODUCTS[GOOSENECK_SCONCE.id].price);
assert(!testHomeHtml.includes(PRODUCTS[GOOSENECK_SCONCE.id].files[0].file));
assert(productSpecs(GOOSENECK_SCONCE).includes('319660644'));
assert.deepEqual(includedFormats(productSpecs(GOOSENECK_SCONCE,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG']);
assert.equal(seoImage(GOOSENECK_SCONCE),previewUrl(GOOSENECK_SCONCE.id,'/social/'+GOOSENECK_SCONCE.id+'.jpg'));
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+GOOSENECK_SCONCE.id+'-'+key+'.jpg'));
assert.equal(tileVariants.get(GOOSENECK_SCONCE.id).length,4);
const gooseneckSession={...s,amount_total:299,metadata:{...s.metadata,items:GOOSENECK_SCONCE.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(gooseneckSession,{has_more:false,data:[{price:{id:PRODUCTS[GOOSENECK_SCONCE.id].price},quantity:1,amount_total:299}]},browser));
assert.equal(shopCollection(WHITE_LANTERN),'light-fixtures');
assert.equal(productRoom(WHITE_LANTERN),'Wall Sconces');
assert.equal(total(itemsFor([WHITE_LANTERN.id])),299);
assert.equal(checkoutForm(browser,itemsFor([WHITE_LANTERN.id])).get('line_items[0][price]'),PRODUCTS[WHITE_LANTERN.id].price);
assert(!testHomeHtml.includes(PRODUCTS[WHITE_LANTERN.id].files[0].file));
assert(productSpecs(WHITE_LANTERN).includes('202051444'));
assert.deepEqual(includedFormats(productSpecs(WHITE_LANTERN,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG']);
assert.equal(seoImage(WHITE_LANTERN),previewUrl(WHITE_LANTERN.id,'/social/'+WHITE_LANTERN.id+'.jpg'));
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+WHITE_LANTERN.id+'-'+key+'.jpg'));
assert.equal(tileVariants.get(WHITE_LANTERN.id).length,4);
const whiteLanternSession={...s,amount_total:299,metadata:{...s.metadata,items:WHITE_LANTERN.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(whiteLanternSession,{has_more:false,data:[{price:{id:PRODUCTS[WHITE_LANTERN.id].price},quantity:1,amount_total:299}]},browser));
assert.equal(shopCollection(BELL_SCONCE),'light-fixtures');
assert.equal(productRoom(BELL_SCONCE),'Wall Sconces');
assert.equal(total(itemsFor([BELL_SCONCE.id])),299);
assert.equal(checkoutForm(browser,itemsFor([BELL_SCONCE.id])).get('line_items[0][price]'),PRODUCTS[BELL_SCONCE.id].price);
assert(!testHomeHtml.includes(PRODUCTS[BELL_SCONCE.id].files[0].file));
assert(productSpecs(BELL_SCONCE).includes('333291277'));
assert.deepEqual(includedFormats(productSpecs(BELL_SCONCE,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG']);
assert.equal(seoImage(BELL_SCONCE),previewUrl(BELL_SCONCE.id,'/social/'+BELL_SCONCE.id+'.jpg'));
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+BELL_SCONCE.id+'-'+key+'.jpg'));
assert.equal(tileVariants.get(BELL_SCONCE.id).length,4);
const bellSession={...s,amount_total:299,metadata:{...s.metadata,items:BELL_SCONCE.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(bellSession,{has_more:false,data:[{price:{id:PRODUCTS[BELL_SCONCE.id].price},quantity:1,amount_total:299}]},browser));
assert.equal(shopCollection(CERAMIC_PENDANT),'light-fixtures');
assert.equal(productRoom(CERAMIC_PENDANT),'Pendant Lamps');
assert.equal(total(itemsFor([CERAMIC_PENDANT.id])),299);
assert.equal(checkoutForm(browser,itemsFor([CERAMIC_PENDANT.id])).get('line_items[0][price]'),PRODUCTS[CERAMIC_PENDANT.id].price);
assert(!testHomeHtml.includes(PRODUCTS[CERAMIC_PENDANT.id].files[0].file));
assert(productSpecs(CERAMIC_PENDANT).includes('90596784'));
assert.deepEqual(includedFormats(productSpecs(CERAMIC_PENDANT,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG']);
assert.equal(seoImage(CERAMIC_PENDANT),'/social/'+CERAMIC_PENDANT.id+'.jpg');
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+CERAMIC_PENDANT.id+'-'+key+'.jpg'));
assert.equal(tileVariants.get(CERAMIC_PENDANT.id).length,4);
const ceramicSession={...s,amount_total:299,metadata:{...s.metadata,items:CERAMIC_PENDANT.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(ceramicSession,{has_more:false,data:[{price:{id:PRODUCTS[CERAMIC_PENDANT.id].price},quantity:1,amount_total:299}]},browser));
assert.equal(shopCollection(STOCKHOLM),'light-fixtures');
assert.equal(productRoom(STOCKHOLM),'Pendant Lamps');
assert(testHomeHtml.includes(STOCKHOLM.name));
assert.equal(total(itemsFor([STOCKHOLM.id])),299);
assert.equal(checkoutForm(browser,itemsFor([STOCKHOLM.id])).get('line_items[0][price]'),PRODUCTS[STOCKHOLM.id].price);
assert(!testHomeHtml.includes(PRODUCTS[STOCKHOLM.id].files[0].file));
assert(productSpecs(STOCKHOLM).includes('20585958'));
assert.deepEqual(includedFormats(productSpecs(STOCKHOLM,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DXF','PNG','STL','3MF']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+STOCKHOLM.id+'-'+key+'.jpg'));
assert.equal(shopCollection(LAUTERS),'light-fixtures');
assert.equal(productRoom(LAUTERS),'Floor Lamps');
assert(testHomeHtml.includes(LAUTERS.name));
assert.equal(total(itemsFor([LAUTERS.id])),299);
assert.equal(checkoutForm(browser,itemsFor([LAUTERS.id])).get('line_items[0][price]'),PRODUCTS[LAUTERS.id].price);
assert(!testHomeHtml.includes(PRODUCTS[LAUTERS.id].files[0].file));
assert(productSpecs(LAUTERS).includes('00405048'));
assert.deepEqual(includedFormats(productSpecs(LAUTERS,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DXF','PNG','STL','3MF']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+LAUTERS.id+'-'+key+'.jpg'));
assert.equal(shopCollection(FORSA),'light-fixtures');
assert(testHomeHtml.includes('data-cat="Lighting"')&&testHomeHtml.includes(FORSA.name));
assert.equal(total(itemsFor([FORSA.id])),299);
assert.equal(checkoutForm(browser,itemsFor([FORSA.id])).get('line_items[0][price]'),PRODUCTS[FORSA.id].price);
assert(!testHomeHtml.includes(PRODUCTS[FORSA.id].files[0].file));
assert(productSpecs(FORSA).includes('60146764'));
assert.deepEqual(includedFormats(productSpecs(FORSA,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DXF','PNG','STL','3MF']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+FORSA.id+'-'+key+'.jpg'));
assert.equal(shopCollection(GULLSUDARE),'light-fixtures');
assert(testHomeHtml.includes('data-cat="Lighting"')&&testHomeHtml.includes(GULLSUDARE.name));
assert.equal(total(itemsFor([GULLSUDARE.id])),299);
assert.equal(checkoutForm(browser,itemsFor([GULLSUDARE.id])).get('line_items[0][price]'),PRODUCTS[GULLSUDARE.id].price);
assert(!testHomeHtml.includes(PRODUCTS[GULLSUDARE.id].files[0].file));
assert(productSpecs(GULLSUDARE).includes('80583616'));
assert.deepEqual(includedFormats(productSpecs(GULLSUDARE,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DXF','PNG','STL','3MF']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+GULLSUDARE.id+'-'+key+'.jpg'));
assert.equal(shopCollection(ROUND_ARM_SOFA),'sofas');
assert.equal(productRoom(ROUND_ARM_SOFA),'Living Room');
assert.equal(total(itemsFor([ROUND_ARM_SOFA.id])),299);
assert.equal(checkoutForm(browser,itemsFor([ROUND_ARM_SOFA.id])).get('line_items[0][price]'),PRODUCTS[ROUND_ARM_SOFA.id].price);
assert(!testHomeHtml.includes(PRODUCTS[ROUND_ARM_SOFA.id].files[0].file));
assert(productSpecs(ROUND_ARM_SOFA).includes('50618518'));
assert.deepEqual(includedFormats(productSpecs(ROUND_ARM_SOFA,'data').groups),["SKP","BLEND","FBX","OBJ","MTL","GLB","DAE","DWG","DXF","PNG"]);
assert(tileAssets.has(SOFA_COLLECTION_CROPS[ROUND_ARM_SOFA.id].tile));
assert.equal(seoImage(ROUND_ARM_SOFA),'/social/'+ROUND_ARM_SOFA.id+'.jpg');
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+ROUND_ARM_SOFA.id+'-'+key+'.jpg'));
assert.equal(shopCollection(LOW_ARM_SECTIONAL),'sofas');
assert.equal(total(itemsFor([LOW_ARM_SECTIONAL.id])),299);
assert.equal(checkoutForm(browser,itemsFor([LOW_ARM_SECTIONAL.id])).get('line_items[0][price]'),PRODUCTS[LOW_ARM_SECTIONAL.id].price);
assert(productSpecs(LOW_ARM_SECTIONAL).includes('s79641599'));
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+LOW_ARM_SECTIONAL.id+'-'+key+'.jpg'));
assert.equal(total(itemsFor([FLAT_NEWEL.id])),299);
assert.equal(total(itemsFor([BARLEY_NEWEL.id])),299);
assert.equal(checkoutForm(browser,itemsFor([FLAT_NEWEL.id])).get('line_items[0][price]'),PRODUCTS[FLAT_NEWEL.id].price);
assert.equal(checkoutForm(browser,itemsFor([BARLEY_NEWEL.id])).get('line_items[0][price]'),PRODUCTS[BARLEY_NEWEL.id].price);
assert(productSpecs(FLAT_NEWEL).includes('204791544'));
assert(productSpecs(BARLEY_NEWEL).includes('napoleon-post-to-post-barly-twist'));
assert.equal(decorativeDetailType(FLAT_NEWEL),'Newel Posts');
assert.equal(decorativeDetailType(BARLEY_NEWEL),'Newel Posts');
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/flat-cap-oak-newel-post-'+key+'.jpg'));
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/barley-twist-oak-newel-post-'+key+'.jpg'));
assert.equal(total(itemsFor([OAK_NEWEL.id])),299);
assert.equal(checkoutForm(browser,itemsFor([OAK_NEWEL.id])).get('line_items[0][price]'),PRODUCTS[OAK_NEWEL.id].price);
assert(productSpecs(OAK_NEWEL).includes('202088483'));
assert.equal(decorativeDetailType(OAK_NEWEL),'Newel Posts');
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/red-oak-box-newel-post-'+key+'.jpg'));
for(const [part,set] of [[CHESTNUT_ARMCHAIR,CHESTNUT_SET],[CHESTNUT_LOVESEAT,CHESTNUT_SET],[CHESTNUT_SOFA,CHESTNUT_SET],[SPOOL201,SPOOL_SET],[SPOOL202,SPOOL_SET],[PATIO_CHAIR,PATIO_LISTING],[PATIO_TABLE,PATIO_LISTING]]){
 const link=fullSetLinks(part);
 assert(link.includes('href="'+listingPath(set)+'"'));
 assert(link.includes('Buy the full set and save'));
 assert.equal(fullSetLinks(set),'');
}
assert.equal(fullSetLinks(CHERRY_SLAT),'');
assert.equal(fullSetLinks(seoById.get('gold')),'');
for (const p of [CHESTNUT_ARMCHAIR,CHESTNUT_LOVESEAT,CHESTNUT_SOFA,CHESTNUT_SET]) {
 assert.equal(total(itemsFor([p.id])),p===CHESTNUT_SET?699:299);
 assert.equal(checkoutForm(browser,itemsFor([p.id])).get('line_items[0][price]'),PRODUCTS[p.id].price);
 assert(productSpecs(p).includes('w010765479'));
 for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+p.id+'-'+key+'.jpg'));
}
assert.deepEqual(uniqueFiles(itemsFor([CHESTNUT_SET.id])),uniqueFiles(itemsFor(CHESTNUT_SET.members))); 
assert.equal(shopCollection(BLUE_CHAISE),'sofas');assert.equal(total(itemsFor([BLUE_CHAISE.id])),299);assert(productSpecs(BLUE_CHAISE).includes('69807887'));
assert.equal(shopCollection(CHESTNUT_LOVESEAT),'sofas');
assert.equal(total(itemsFor([NEWEL.id])),299);
assert.equal(checkoutForm(browser,itemsFor([NEWEL.id])).get('line_items[0][price]'),PRODUCTS[NEWEL.id].price);
assert(productSpecs(NEWEL).includes('202088458'));
assert.equal(decorativeDetailType(NEWEL),'Newel Posts');
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/ball-top-newel-post-'+key+'.jpg'));
for(const html of [testHomeHtml,testChairsHtml,testSofasHtml,testTablesHtml]){
 assert(html.includes('<meta property="og:image" content="'+storeDomain+'/social/dds-store.jpg">'));
 assert(html.includes('<meta name="twitter:card" content="summary_large_image">'));
}
const resolveCard=require('node:vm').runInNewContext(testHomeHtml.match(/const image=p=>.*?(?=;const safeJSON)/)[0]+';image');
for (const p of publicListings.filter(p=>p.previewViews)) {
 assert.equal(resolveCard(p),previewUrl(p.id,p.image));
 assert.equal(seoImage(p),previewUrl(p.id,'/social/'+p.id+'.jpg'));
 assert.equal(tileVariants.get(p.id).length,4);
}
assert.equal(resolveCard({id:BONDHOLMEN_LOVESEAT.id}),BONDHOLMEN_LOVESEAT.image);
assert.equal(resolveCard({id:BONDHOLMEN_ARMCHAIR.id}),BONDHOLMEN_ARMCHAIR.image);
assert.equal(resolveCard({id:EUCALYPTUS_TABLE.id}),EUCALYPTUS_TABLE.image);
assert.equal(resolveCard({id:RECTANGULAR_EUCALYPTUS.id}),RECTANGULAR_EUCALYPTUS.image);
assert.equal(resolveCard({id:ASH_DINING_SET.id}),ASH_DINING_SET.image);
assert.equal(resolveCard({id:EUCALYPTUS_SET.id}),EUCALYPTUS_SET.image);
assert.equal(resolveCard({id:MISSION_SCONCE.id}),MISSION_SCONCE.image);
assert.equal(resolveCard({id:GOOSENECK_SCONCE.id}),previewUrl(GOOSENECK_SCONCE.id,GOOSENECK_SCONCE.image));
assert.equal(resolveCard({id:WHITE_LANTERN.id}),previewUrl(WHITE_LANTERN.id,WHITE_LANTERN.image));
assert.equal(resolveCard({id:BELL_SCONCE.id}),previewUrl(BELL_SCONCE.id,BELL_SCONCE.image));
assert.equal(resolveCard({id:CERAMIC_PENDANT.id}),CERAMIC_PENDANT.image);
assert.equal(resolveCard({id:ASH_PADDED_CHAIR.id}),ASH_PADDED_CHAIR.image);
assert.equal(resolveCard({id:CURVED_ASH_CHAIR.id}),CURVED_ASH_CHAIR.image);
assert.equal(resolveCard({id:WOVEN_RATTAN_ARMCHAIR.id}),previewUrl(WOVEN_RATTAN_ARMCHAIR.id,WOVEN_RATTAN_ARMCHAIR.image));
assert.equal(resolveCard({id:ACACIA_RECLINER.id}),ACACIA_RECLINER.image);
assert.equal(resolveCard({id:ASH_PENDANT.id}),ASH_PENDANT.image);
assert(localCards.has(DOCKSTA.image));
assert.equal(resolveCard({id:MANGO_CONSOLE.id}),MANGO_CONSOLE.image+'?v=2');
assert.equal(seoImage(MANGO_CONSOLE),'/social/'+MANGO_CONSOLE.id+'.jpg?v=2');
assert.equal(total(itemsFor([WALNUT_DIVIDER.id])),299);
assert.equal(checkoutForm(browser,itemsFor([WALNUT_DIVIDER.id])).get('line_items[0][price]'),PRODUCTS[WALNUT_DIVIDER.id].price);
assert(productSpecs(WALNUT_DIVIDER).includes('/s424936'));
assert.deepEqual(includedFormats(productSpecs(WALNUT_DIVIDER,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG','TXT']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+WALNUT_DIVIDER.id+'-'+key+'.jpg'));
assert(!testHomeHtml.includes(PRODUCTS[WALNUT_DIVIDER.id].files[0].file));
assert.equal(shopCollection(STEEL_PINE_BOOKCASE),'bookcases');
assert.equal(productRoom(STEEL_PINE_BOOKCASE),'Storage');
assert(validCart({ids:[STEEL_PINE_BOOKCASE.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([STEEL_PINE_BOOKCASE.id])),299);
assert.equal(checkoutForm(browser,itemsFor([STEEL_PINE_BOOKCASE.id])).get('line_items[0][price]'),PRODUCTS[STEEL_PINE_BOOKCASE.id].price);
assert(productSpecs(STEEL_PINE_BOOKCASE).includes('fjaellbo-shelf-unit-black-70339291/'));
assert.deepEqual(includedFormats(productSpecs(STEEL_PINE_BOOKCASE,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG','STL','3MF','TXT']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+STEEL_PINE_BOOKCASE.id+'-'+key+'.jpg'));
assert(!testHomeHtml.includes(PRODUCTS[STEEL_PINE_BOOKCASE.id].files[0].file));
assert.equal(shopCollection(CREAM_CHAISE),'sofas');
assert.equal(shopCollection(HONEY_ACACIA),'cabinets-and-storage');
assert.equal(shopCollection(STEEL_PINE_MEDIA),'cabinets-and-storage');
assert.equal(productRoom(STEEL_PINE_MEDIA),'Living Room');
assert(validCart({ids:[STEEL_PINE_MEDIA.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([CREAM_CHAISE.id])),299);
assert.equal(total(itemsFor([HONEY_ACACIA.id])),299);
assert.equal(total(itemsFor([STEEL_PINE_MEDIA.id])),299);
assert.equal(checkoutForm(browser,itemsFor([CREAM_CHAISE.id])).get('line_items[0][price]'),PRODUCTS[CREAM_CHAISE.id].price);
assert.equal(checkoutForm(browser,itemsFor([HONEY_ACACIA.id])).get('line_items[0][price]'),PRODUCTS[HONEY_ACACIA.id].price);
assert.equal(checkoutForm(browser,itemsFor([STEEL_PINE_MEDIA.id])).get('line_items[0][price]'),PRODUCTS[STEEL_PINE_MEDIA.id].price);
assert(productSpecs(STEEL_PINE_MEDIA).includes('fjaellbo-tv-unit-black-60566439/'));
assert.deepEqual(includedFormats(productSpecs(STEEL_PINE_MEDIA,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG','STL','3MF','TXT']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+STEEL_PINE_MEDIA.id+'-'+key+'.jpg'));
assert(!testHomeHtml.includes(PRODUCTS[STEEL_PINE_MEDIA.id].files[0].file));
{
 const set=STORAGE_BUNDLE, items=itemsFor([set.id]);
 assert.equal(total(items),999);
 assert.equal(total(itemsFor(set.members)),1196);
 assert.deepEqual(uniqueFiles(items),uniqueFiles(itemsFor(set.members)));
 assert.equal(uniqueFiles(items).length,4);
 assert.equal(checkoutForm(browser,items).get('line_items[0][price]'),PRODUCTS[set.id].price);
 for(const id of set.members){
  assert(!validCart({ids:[id,set.id],requestId:crypto.randomUUID()}));
  assert(fullSetLinks(seoById.get(id)).includes(listingPath(set)));
 }
}
assert.equal(shopCollection(STEEL_PINE_SET),'cabinets-and-storage');
assert.equal(productRoom(STEEL_PINE_SET),'Living Room');
assert(validCart({ids:[STEEL_PINE_SET.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([STEEL_PINE_SET.id])),299);
assert.equal(checkoutForm(browser,itemsFor([STEEL_PINE_SET.id])).get('line_items[0][price]'),PRODUCTS[STEEL_PINE_SET.id].price);
assert(productSpecs(STEEL_PINE_SET).includes('fjaellbo-tv-storage-combination-black-s99572868/'));
assert.deepEqual(includedFormats(productSpecs(STEEL_PINE_SET,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG','STL','3MF','TXT']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+STEEL_PINE_SET.id+'-'+key+'.jpg'));
assert(!testHomeHtml.includes(PRODUCTS[STEEL_PINE_SET.id].files[0].file));
assert.equal(shopCollection(NARROW_STEEL_PINE_BOOKCASE),'bookcases');
assert.equal(productRoom(NARROW_STEEL_PINE_BOOKCASE),'Storage');
assert(validCart({ids:[NARROW_STEEL_PINE_BOOKCASE.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([NARROW_STEEL_PINE_BOOKCASE.id])),299);
assert.equal(checkoutForm(browser,itemsFor([NARROW_STEEL_PINE_BOOKCASE.id])).get('line_items[0][price]'),PRODUCTS[NARROW_STEEL_PINE_BOOKCASE.id].price);
assert(productSpecs(NARROW_STEEL_PINE_BOOKCASE).includes('fjaellbo-shelf-unit-black-70342199/'));
assert.deepEqual(includedFormats(productSpecs(NARROW_STEEL_PINE_BOOKCASE,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG','STL','3MF','TXT']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+NARROW_STEEL_PINE_BOOKCASE.id+'-'+key+'.jpg'));
assert(!testHomeHtml.includes(PRODUCTS[NARROW_STEEL_PINE_BOOKCASE.id].files[0].file));
assert.equal(total(itemsFor([PINE_CONSOLE.id])),299);
assert.equal(checkoutForm(browser,itemsFor([PINE_CONSOLE.id])).get('line_items[0][price]'),PRODUCTS[PINE_CONSOLE.id].price);
assert(productSpecs(PINE_CONSOLE).includes('/s247975'));
assert.deepEqual(includedFormats(productSpecs(PINE_CONSOLE,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG','TXT']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+PINE_CONSOLE.id+'-'+key+'.jpg'));
assert(!testHomeHtml.includes(PRODUCTS[PINE_CONSOLE.id].files[0].file));
assert.equal(total(itemsFor([PINE_BEDSIDE.id])),299);
assert.equal(checkoutForm(browser,itemsFor([PINE_BEDSIDE.id])).get('line_items[0][price]'),PRODUCTS[PINE_BEDSIDE.id].price);
assert.equal(productRoom(PINE_BEDSIDE),'Bedroom');
assert(productSpecs(PINE_BEDSIDE).includes('/hemnes-nightstand-white-stain-20200456/'));
assert.deepEqual(includedFormats(productSpecs(PINE_BEDSIDE,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','STL','DWG','DXF','PNG','TXT']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+PINE_BEDSIDE.id+'-'+key+'.jpg'));
assert(!testHomeHtml.includes(PRODUCTS[PINE_BEDSIDE.id].files[0].file));
assert.equal(total(itemsFor([OVAL_VANITY.id])),299);
assert.equal(checkoutForm(browser,itemsFor([OVAL_VANITY.id])).get('line_items[0][price]'),PRODUCTS[OVAL_VANITY.id].price);
assert.equal(productRoom(OVAL_VANITY),'Bedroom');
assert(productSpecs(OVAL_VANITY).includes('/hemnes-dressing-table-with-mirror-white-30374413/'));
assert.deepEqual(includedFormats(productSpecs(OVAL_VANITY,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','STL','DWG','DXF','PNG','TXT']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+OVAL_VANITY.id+'-'+key+'.jpg'));
assert(!testHomeHtml.includes(PRODUCTS[OVAL_VANITY.id].files[0].file));
assert.equal(total(itemsFor([OAK_CONSOLE.id])),299);
assert.equal(checkoutForm(browser,itemsFor([OAK_CONSOLE.id])).get('line_items[0][price]'),PRODUCTS[OAK_CONSOLE.id].price);
assert(productSpecs(OAK_CONSOLE).includes('/s626705'));
assert.deepEqual(includedFormats(productSpecs(OAK_CONSOLE,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG','TXT']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+OAK_CONSOLE.id+'-'+key+'.jpg'));
assert(!testHomeHtml.includes(PRODUCTS[OAK_CONSOLE.id].files[0].file));
assert.equal(total(itemsFor([WAVE_CREDENZA.id])),299);
assert.equal(checkoutForm(browser,itemsFor([WAVE_CREDENZA.id])).get('line_items[0][price]'),PRODUCTS[WAVE_CREDENZA.id].price);
assert(productSpecs(WAVE_CREDENZA).includes('/s353220'));
assert.deepEqual(includedFormats(productSpecs(WAVE_CREDENZA,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG','TXT']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+WAVE_CREDENZA.id+'-'+key+'.jpg'));
assert(!testHomeHtml.includes(PRODUCTS[WAVE_CREDENZA.id].files[0].file));
assert.equal(total(itemsFor([MANGO_CONSOLE.id])),299);
assert.equal(checkoutForm(browser,itemsFor([MANGO_CONSOLE.id])).get('line_items[0][price]'),PRODUCTS[MANGO_CONSOLE.id].price);
assert(productSpecs(MANGO_CONSOLE).includes('/s336299'));
assert.deepEqual(includedFormats(productSpecs(MANGO_CONSOLE,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG','TXT']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+MANGO_CONSOLE.id+'-'+key+'.jpg'));
assert(!testHomeHtml.includes(PRODUCTS[MANGO_CONSOLE.id].files[0].file));
assert.equal(resolveCard({id:ASH_TABLE_200.id}),ASH_TABLE_200.image);
assert.equal(shopCollection(ASH_TABLE_200),'tables');
assert.equal(total(itemsFor([ASH_TABLE_200.id])),299);
assert.equal(checkoutForm(browser,itemsFor([ASH_TABLE_200.id])).get('line_items[0][price]'),PRODUCTS[ASH_TABLE_200.id].price);
assert.notEqual(PRODUCTS[ASH_TABLE_200.id].price,PRODUCTS[ASH_TABLE.id].price);
assert(productSpecs(ASH_TABLE_200).includes('10563773/'));
assert.deepEqual(includedFormats(productSpecs(ASH_TABLE_200,'data').groups),['SKP','BLEND','FBX','OBJ','MTL','GLB','DAE','DWG','DXF','PNG','TXT']);
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+ASH_TABLE_200.id+'-'+key+'.jpg'));
assert(!testHomeHtml.includes(PRODUCTS[ASH_TABLE_200.id].files[0].file));
assert.equal(resolveCard({id:ASH_TABLE.id}),ASH_TABLE.image);
assert.equal(shopCollection(ASH_TABLE),'tables');
assert.equal(total(itemsFor([ASH_TABLE.id])),299);
assert.equal(checkoutForm(browser,itemsFor([ASH_TABLE.id])).get('line_items[0][price]'),PRODUCTS[ASH_TABLE.id].price);
assert(productSpecs(ASH_TABLE).includes('Native .skp and .dwg files are not included.'));
assert.deepEqual(includedFormats(productSpecs(ASH_TABLE,'data').groups),['BLEND','FBX','OBJ','MTL','GLB','DAE','RB','DXF','PNG','TXT']);
assert.equal(resolveCard({id:DOCKSTA.id}),DOCKSTA.image+'?v=2');
assert.equal(seoImage(DOCKSTA),resolveCard(DOCKSTA));
assert(tileAssets.has(TABLE_COLLECTION_CROPS[DOCKSTA.id].tile));
for(const p of [STOCKHOLM,LAUTERS,FORSA,GULLSUDARE,ROUND_ARM_SOFA,LOW_ARM_SECTIONAL,BLUE_CHAISE,ACANTHUS_CORBEL,DOUBLE_SCROLL,OVAL_SCROLL,SCROLL_CAPITAL,CORINTHIAN_LEAF,NEWEL,OAK_NEWEL,FLAT_NEWEL,BARLEY_NEWEL])assert.equal(resolveCard({id:p.id}),p.image);
assert.equal(shopCollection(ACANTHUS_CORBEL),'decorative-details');
assert.equal(decorativeDetailType(ACANTHUS_CORBEL),'Corbels');
assert.equal(total(itemsFor([ACANTHUS_CORBEL.id])),349);
assert.equal(checkoutForm(browser,itemsFor([ACANTHUS_CORBEL.id])).get('line_items[0][price]'),PRODUCTS[ACANTHUS_CORBEL.id].price);
assert.deepEqual(uniqueFiles(itemsFor([ACANTHUS_CORBEL.id])).map(f=>f.filename),['Acanthus_Leaf_Corbel_DDS.zip']);
assert(!testHomeHtml.includes(PRODUCTS[ACANTHUS_CORBEL.id].files[0].file));
assert(productSpecs(ACANTHUS_CORBEL).includes('https://www.architecturaldepot.com/COR05X03X08ED.html'));
for(const key of ['reference','views','cad'])assert(localCards.has('/preview/'+ACANTHUS_CORBEL.id+'-'+key+'.jpg'));
assert.equal(total(itemsFor([DOUBLE_SCROLL.id])),349);
assert.equal(checkoutForm(browser,itemsFor([DOUBLE_SCROLL.id])).get("line_items[0][price]"),PRODUCTS[DOUBLE_SCROLL.id].price);
assert(productSpecs(DOUBLE_SCROLL).includes("https://www.architecturaldepot.com/COR04X04X07DE.html"));
for(const key of ["reference","views","cad"])assert(localCards.has("/preview/double-scroll-corbel-"+key+".jpg"));
assert.equal(total(itemsFor([OVAL_SCROLL.id])),349);
assert.equal(checkoutForm(browser,itemsFor([OVAL_SCROLL.id])).get("line_items[0][price]"),PRODUCTS[OVAL_SCROLL.id].price);
assert(productSpecs(OVAL_SCROLL).includes("https://www.architecturaldepot.com/ONL13X05X01MA.html"));
for(const key of ["reference","views","cad"])assert(localCards.has("/preview/oval-scroll-cartouche-"+key+".jpg"));
assert.equal(total(itemsFor([SCROLL_CAPITAL.id])),349);
assert.equal(total(itemsFor([CORINTHIAN_LEAF.id])),349);assert.equal(checkoutForm(browser,itemsFor([CORINTHIAN_LEAF.id])).get('line_items[0][price]'),PRODUCTS[CORINTHIAN_LEAF.id].price);assert(productSpecs(CORINTHIAN_LEAF).includes('https://www.architecturaldepot.com/CAP25X25X08RC.html'));assert.equal(decorativeDetailType(CORINTHIAN_LEAF),'Capitals');for(const key of ['reference','views','cad'])assert(localCards.has('/preview/corinthian-leaf-capital-'+key+'.jpg'));
assert.equal(checkoutForm(browser,itemsFor([SCROLL_CAPITAL.id])).get("line_items[0][price]"),PRODUCTS[SCROLL_CAPITAL.id].price);
assert(productSpecs(SCROLL_CAPITAL).includes("https://www.architecturaldepot.com/CAP17X11X05AC.html"));
for(const key of ["reference","views","cad"])assert(localCards.has("/preview/carved-scroll-pilaster-capital-"+key+".jpg"));
for(const listing of storefrontCatalog.filter(p=>p.active)){
 for(const file of PRODUCTS[listing.id].files){
  if(file.filename.endsWith('_DDS.zip')){
   assert(customerFilename(file).startsWith('Digital_Design_Supply_'));
   assert(!/stagefold|spool_20|carver_round|antinomia|lyncohome|corvus|sunmory|flows_3|gray_cloud/i.test(customerFilename(file)));
  }
 }
}
assert(productSpecs(SPOOL201).includes('For sourcing only.'));
const tables=[RECTANGULAR_EUCALYPTUS,EUCALYPTUS_TABLE,ASH_TABLE_200,ASH_TABLE,DOCKSTA,ANTINOMIA,LYNCOHOME,PINE_CONSOLE,PINE_BEDSIDE,OVAL_VANITY,OAK_CONSOLE,CORVUS,PATIO_TABLE,CARVER_NERO,CARVER_TEAK];
const storage=[WAVE_CREDENZA,MANGO_CONSOLE,STEEL_PINE_MEDIA,STEEL_PINE_SET,HONEY_ACACIA];
for(const name of ['Oak Sideboard','Dining Buffet','Tall Cabinet','TV Stand'])assert.equal(shopCollection({name,category:'Furniture'}),'cabinets-and-storage');
for(const table of [PINE_CONSOLE,PINE_BEDSIDE,OVAL_VANITY,OAK_CONSOLE])assert.equal(shopCollection(table),'tables');
const bookcases=[CHERRY_SLAT,STAGGERED_GRID,EIGHT_BAY,HALF_MOON,SUNMORY,WALNUT_DIVIDER,STEEL_PINE_BOOKCASE,NARROW_STEEL_PINE_BOOKCASE];
const decorativeDetails=[ACANTHUS_CORBEL,DOUBLE_SCROLL,OVAL_SCROLL,SCROLL_CAPITAL,CORINTHIAN_LEAF,NEWEL,OAK_NEWEL,FLAT_NEWEL,BARLEY_NEWEL];
const fixtures=[GOOSENECK_SCONCE,WHITE_LANTERN,BELL_SCONCE,MISSION_SCONCE,CERAMIC_PENDANT,ASH_PENDANT,STOCKHOLM,LAUTERS,FORSA,GULLSUDARE];
const catalogFixture=[...chairs,...sofas,...tables,...bookcases,...storage,...fixtures,...decorativeDetails,FLORAL_ARCHIVE_LISTING];
const groupsHome=groupShopItems(catalogFixture,catalogFixture,'');
const outdoorPieces=catalogFixture.filter(p=>p.category==='Furniture'&&p.room==='Outdoor');
assert.equal(groupsHome.count,9);
assert.deepEqual(groupsHome.groups,[{id:'chairs',items:chairs},{id:'sofas',items:sofas},{id:'tables',items:tables},{id:'bookcases',items:bookcases},{id:'cabinets-and-storage',items:storage},{id:'light-fixtures',items:fixtures},{id:'decorative-details',items:decorativeDetails},{id:'outdoor-furniture',items:outdoorPieces}]);
assert.deepEqual(groupsHome.products,[FLORAL_ARCHIVE_LISTING]);
assert.equal(shopCollection({category:'Lighting',name:'Wall Sconce'}),'light-fixtures');
const outdoorPage=storefront('outdoor-furniture');
const outdoorListings=publicListings.filter(p=>p.category==='Furniture'&&p.room==='Outdoor');
const outdoorIds=outdoorListings.map(p=>p.id).sort();
for(const piece of [...outdoorPieces,SPOOL_SET,PATIO_LISTING])assert(outdoorIds.includes(piece.id),piece.id);
assert(!outdoorIds.includes(ROUND_ARM_SOFA.id));
assert(inCollection({category:'Furniture',name:'Garden bench'},'outdoor-furniture'));
assert(!inCollection({category:'Lighting',room:'Outdoor',name:'Garden lamp'},'outdoor-furniture'));
const outdoorGroup=groupShopItems(publicListings.filter(p=>p.kind!=='bundle'),publicListings,'').groups.find(g=>g.id==='outdoor-furniture');
assert.deepEqual(outdoorGroup.items,outdoorListings);
const renderCover=require('node:vm').runInNewContext('('+collectionCards.toString()+')');
const outdoorCard=renderCover([outdoorGroup]);
assert(outdoorCard.includes('href="/outdoor-furniture"')&&outdoorCard.includes(outdoorIds.length+' designs')&&!outdoorCard.includes('data-add'));
assert.equal(Object.keys(outdoorCovers).length,4);
for(const [id,url] of Object.entries(outdoorCovers)){
 assert(tileAssets.has(url));
}
const outdoorNav=outdoorPage.match(/<nav class="collection-nav" aria-label="Outdoor Furniture by type">([\s\S]*?)<\/nav>/)[1];
assert.deepEqual([...outdoorNav.matchAll(/data-open="([^"]+)"/g)].map(m=>m[1]).sort(),outdoorIds);
for(const label of ['Chairs','Sofas','Tables','Sets'])assert(outdoorNav.includes('data-detail-type="'+label+'"'));
assert(seoSitemap().includes(storeDomain+'/outdoor-furniture</loc>'));
const fixturesPage=storefront('light-fixtures');
assert(fixturesPage.includes('aria-label="Light Fixtures by type"'));
assert(fixturesPage.includes('<summary>Pendant Lamps <span class="room-count">') && fixturesPage.includes('data-open="'+STOCKHOLM.id+'"'));
assert(fixturesPage.includes('data-open="'+ASH_PENDANT.id+'"'));
assert(fixturesPage.includes('data-open="'+GOOSENECK_SCONCE.id+'"'));
assert(fixturesPage.includes('data-open="'+WHITE_LANTERN.id+'"'));
assert(fixturesPage.includes('data-open="'+BELL_SCONCE.id+'"'));
assert(fixturesPage.includes('<summary>Wall Sconces <span class="room-count">') && fixturesPage.includes('data-open="'+MISSION_SCONCE.id+'"'));
assert(fixturesPage.includes('data-open="'+CERAMIC_PENDANT.id+'"'));
assert(fixturesPage.includes('Browse individual light fixtures'));
assert(testHomeHtml.includes('data-cat="Lighting" aria-pressed="false">Light Fixtures</button>'));
const fixtureCard=renderCover([{id:'light-fixtures',items:fixtures}]);
assert(fixtureCard.includes('href="/light-fixtures"')&&fixtureCard.includes('<h3>Light Fixtures</h3>')&&!fixtureCard.includes('data-add'));
assert(fixtureCard.includes(fixtures.length+' designs'));
assert(seoSitemap().includes(storeDomain+'/light-fixtures</loc>'));
 assert.equal(shopCollection({category:'Ornament',name:'Gold Ornament'}),'decorative-details');
 assert.equal(shopCollection({category:'Architecture',room:'Millwork',name:'Future corbel'}),'decorative-details');
 assert.equal(shopCollection({category:'Architecture',name:'Art Deco Railings'}),'');
 const decorativeCard=renderCover([{id:'decorative-details',items:decorativeDetails}]);
 assert(decorativeCard.includes('href="/decorative-details"'));
 assert(decorativeCard.includes(decorativeDetails.length+' decorative assets'));
 const detailsHtml=storefront('decorative-details');
 assert(detailsHtml.includes('<h1>Decorative Details</h1>'));
 assert(detailsHtml.includes('const collectionPage="decorative-details";'));
 assert(detailsHtml.includes('Browse by type'));
 for(const label of ['Capitals','Corbels','Cartouches','Moldings','Newel Posts','Ornaments'])assert(detailsHtml.includes('data-detail-type="'+label+'"'));
 assert.equal(decorativeDetailType(SCROLL_CAPITAL),'Capitals');
 assert.equal(decorativeDetailType(DOUBLE_SCROLL),'Corbels');
 assert.equal(decorativeDetailType(OVAL_SCROLL),'Cartouches');
 assert.equal(decorativeDetailType({name:'Acanthus Moulding'}),'Moldings');
 assert.equal(decorativeDetailType({name:'Gold Acanthus Ornaments'}),'Ornaments');
 assert.equal(shopCollection({category:'Architecture',name:'Acanthus Molding'}),'decorative-details');
 assert.equal(shopCollection({category:'Architecture',name:'Art Deco Railings'}),'');
 const decorativeMenu=decorativeDetailsMenu(storefrontCatalog.filter(p=>p.active&&p.kind!=='bundle'&&shopCollection(p)==='decorative-details'));
 assert(decorativeMenu.includes('data-detail-type="Moldings"'));
 assert(decorativeMenu.includes('data-detail-type="" aria-pressed="true"'));
 for(const label of ['Capitals','Corbels','Cartouches','Moldings','Newel Posts','Ornaments']){
  const section=decorativeMenu.split('</details>').find(block=>block.includes('<summary>'+label+' '));
  assert(section,'Missing decorative type dropdown: '+label);
  const items=storefrontCatalog.filter(p=>p.active&&p.kind!=='bundle'&&shopCollection(p)==='decorative-details'&&decorativeDetailType(p)===label);
  assert(section.includes('<span class="room-count">'+items.length+'</span>'));
  for(const p of items)assert(section.includes('data-open="'+safeHtml(p.id)+'" aria-haspopup="dialog">'+safeHtml(p.name)+'</button>'));
  if(!items.length)assert(section.includes('No products yet'));
 }
 for(const [,code] of detailsHtml.matchAll(/<script>([\s\S]*?)<\/script>/g))new (require('node:vm').Script)(code);
 assert(seoSitemap().includes(storeDomain+'/decorative-details</loc>'));
for(const {id,items} of groupsHome.groups){
 assert.deepEqual(groupShopItems(catalogFixture,catalogFixture,id),{products:items,groups:[],count:items.length});
 assert.equal(groupShopItems([FLORAL_ARCHIVE_LISTING],catalogFixture,id).count,0);
 assert.equal(groupShopItems([items[0]],catalogFixture,'').count,inCollection(items[0],'outdoor-furniture')?2:1);
}
const sofaCard=renderCover([{id:'sofas',items:sofas}]);
assert(sofaCard.includes('href="/sofas"'));assert(sofaCard.includes(sofas.length+' individual sofas'));assert(!sofaCard.includes('data-add'));
const card=renderCover([{id:'chairs',items:chairs}]);
assert(card.includes('href="/chairs"')&&card.includes(chairs.length+' individual chairs'));
const largerCard=renderCover([{id:'chairs',items:[...chairs,{id:'new-chair'}]}]);
assert(largerCard.includes((chairs.length+1)+' individual chairs'));
assert.equal((largerCard.match(/<img /g)||[]).length,2);
assert(testHomeHtml.includes('const collectionPage="";'));
assert(!testHomeHtml.includes('<nav class="collection-nav"'));
assert.equal(productRoom({name:'Patio Dining Chair'}),'Outdoor');
assert.equal(productRoom({name:'Folding Chair'}),'Other');
assert.equal(productRoom({name:'Patio Chair',room:'Sunroom'}),'Sunroom');
for(const [page,name] of [[testChairsHtml,'Chairs'],[testSofasHtml,'Sofas'],[testTablesHtml,'Tables'],[storefront('bookcases'),'Bookcases'],[storefront('cabinets-and-storage'),'Cabinets & Storage'],[fixturesPage,'Light Fixtures']]){
 const slug=name.toLowerCase().replace('&','and').replaceAll(' ','-');
 assert(page.includes('const collectionPage="'+slug+'";'));
 assert(page.includes('<h1>'+seoEscape(name)+'</h1>'));assert(page.includes('href="/#shop">← All collections'));
 const menu=page.match(/<nav class="collection-nav"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
 assert(menu,'Missing '+name+' browse menu');
 const listed=storefrontCatalog.filter(p=>p.active&&p.kind!=='bundle'&&shopCollection(p)===slug);
 assert.deepEqual([...menu.matchAll(/data-open="([^"]+)"/g)].map(m=>m[1]).sort(),listed.map(p=>p.id).sort());
 for(const room of new Set(listed.map(p=>p.room))){
  const members=listed.filter(p=>p.room===room);
  const section=menu.split('</details>').find(block=>block.includes('<summary>'+safeHtml(room)+' '));
  assert(section?.includes('<span class="room-count">'+members.length+'</span>'));
  for(const p of members)assert(section.includes('data-open="'+safeHtml(p.id)+'" aria-haspopup="dialog">'+safeHtml(p.name)+'</button>'));
 }
}
// Exercise search against the public catalog without a browser or a network call.
{
 const element=()=>({value:'',parentElement:{before(){}},append(){},addEventListener(){},setAttribute(){},removeAttribute(){}});
 const entries=storefrontCatalog.filter(p=>p.active&&p.kind!=='bundle');
 const search=require('node:vm').runInNewContext('('+createProductSearch.toString()+')()',{
  document:{createElement:element},$:element,shopCollection,inCollection,collectionPage:'',catalog:entries,groupShopItems
 });
 const ids=q=>Array.from(search(entries,q,false).products,p=>p.id);
 let chosenType='Capitals';
 const outdoorSearch=require('node:vm').runInNewContext('('+createProductSearch.toString()+')()',{
  document:{createElement:element,querySelector:()=>({getAttribute:()=>chosenType})},$:element,shopCollection,inCollection,outdoorType,collectionPage:'outdoor-furniture',catalog:publicListings,groupShopItems
 });
 for(const label of ['Chairs','Sofas','Tables','Sets','']){
  chosenType=label;
  const expected=outdoorListings.filter(p=>!label||outdoorType(p)===label).map(p=>p.id);
  assert.deepEqual(Array.from(outdoorSearch(publicListings,'',false).products,p=>p.id),expected);
 }
 assert.deepEqual(Array.from(outdoorSearch(publicListings,'bondholmen set',false).products,p=>p.id),[EUCALYPTUS_SET.id]);
 assert.deepEqual(Array.from(outdoorSearch(publicListings,'lounge set',false).products,p=>p.id),[SPOOL_SET.id]);
 assert.equal(outdoorSearch(publicListings,'bentwood',false).count,0);
 chosenType='Capitals';
 const detailSearch=require('node:vm').runInNewContext('('+createProductSearch.toString()+')()',{
  document:{createElement:element,querySelector:()=>({getAttribute:()=>chosenType})},$:element,shopCollection,inCollection,decorativeDetailType,collectionPage:'decorative-details',catalog:entries,groupShopItems
 });
 assert(Array.from(detailSearch(entries,'',false).products,p=>p.id).includes(SCROLL_CAPITAL.id));
 assert(detailSearch(entries,'',false).products.every(p=>decorativeDetailType(p)==='Capitals'));
 chosenType='Corbels';assert(Array.from(detailSearch(entries,'',false).products,p=>p.id).includes(DOUBLE_SCROLL.id));
 chosenType='Cartouches';assert(Array.from(detailSearch(entries,'',false).products,p=>p.id).includes(OVAL_SCROLL.id));
 chosenType='Moldings';assert(detailSearch(entries,'',false).products.every(p=>decorativeDetailType(p)==='Moldings'));
 chosenType='';assert.equal(detailSearch(entries,'',false).count,entries.filter(p=>shopCollection(p)==='decorative-details').length);
 assert(search(entries,'',false).groups.length>0);
 assert.equal(search(entries,'',true).groups.length,0);
 assert.deepEqual(ids('cabinets & storage').sort(),entries.filter(p=>inCollection(p,'cabinets-and-storage')).map(p=>p.id).sort());
 assert(ids('sideboard').includes(WAVE_CREDENZA.id));
 assert(ids('media console').includes(MANGO_CONSOLE.id));
 assert.deepEqual(ids('fjällbo').sort(),[STEEL_PINE_BOOKCASE.id,NARROW_STEEL_PINE_BOOKCASE.id,STEEL_PINE_MEDIA.id,STEEL_PINE_SET.id].sort());
 assert.deepEqual(ids('70339291'),[STEEL_PINE_BOOKCASE.id]);
 assert.deepEqual(ids('60566439'),[STEEL_PINE_MEDIA.id]);
 assert.deepEqual(ids('99572868'),[STEEL_PINE_SET.id]);
 assert(ids('tv console').includes(STEEL_PINE_SET.id));
 assert(ids('media console').includes(STEEL_PINE_MEDIA.id));

 assert.deepEqual(ids('70342199'),[NARROW_STEEL_PINE_BOOKCASE.id]);
 assert(ids('pine bookshelf').includes(NARROW_STEEL_PINE_BOOKCASE.id));
 assert(ids('pine bookshelf').includes(STEEL_PINE_BOOKCASE.id));
 assert.deepEqual(ids('saltmyran'),[ROUND_ARM_SOFA.id]);
 assert.deepEqual(ids('50618518'),[ROUND_ARM_SOFA.id]);
 assert(ids('bondholmen').includes(BONDHOLMEN_LOVESEAT.id));
 assert.deepEqual(ids('80558184'),[BONDHOLMEN_LOVESEAT.id]);
 assert(ids('bondholmen').includes(BONDHOLMEN_ARMCHAIR.id));
 assert.deepEqual(ids('30558172'),[BONDHOLMEN_ARMCHAIR.id]);
 assert(ids('bondholmen').includes(EUCALYPTUS_TABLE.id));
 assert.deepEqual(ids('50558190'),[EUCALYPTUS_TABLE.id]);
 assert(ids('bondholmen').includes(RECTANGULAR_EUCALYPTUS.id));
 assert.deepEqual(ids('00558197'),[RECTANGULAR_EUCALYPTUS.id]);
 assert(ids('tallmyra').includes(ASH_PADDED_CHAIR.id));
 assert.deepEqual(ids('90561044'),[ASH_PADDED_CHAIR.id]);
 assert(ids('lisabo').includes(CURVED_ASH_CHAIR.id));
 assert.deepEqual(ids('00457235'),[CURVED_ASH_CHAIR.id]);
 assert(ids('ulvevaer').includes(WOVEN_RATTAN_ARMCHAIR.id));
 assert.deepEqual(ids('00608833'),[WOVEN_RATTAN_ARMCHAIR.id]);
 assert(ids('nammaro').includes(ACACIA_RECLINER.id));
 assert.deepEqual(ids('50510301'),[ACACIA_RECLINER.id]);
 assert(ids('sjomakt').includes(ASH_PENDANT.id));
 assert.deepEqual(ids('10595689'),[ASH_PENDANT.id]);
 assert.deepEqual(ids('lauters'),[LAUTERS.id]);
 assert.deepEqual(ids('338835424'),[MISSION_SCONCE.id]);
 assert.deepEqual(ids('port oxford'),[MISSION_SCONCE.id]);
 assert.deepEqual(ids('319660644'),[GOOSENECK_SCONCE.id]);
 assert.deepEqual(ids('p5622-31'),[GOOSENECK_SCONCE.id]);
 assert.deepEqual(ids('202051444'),[WHITE_LANTERN.id]);
 assert.deepEqual(ids('hbi-4192-wh'),[WHITE_LANTERN.id]);
 assert.deepEqual(ids('333291277'),[BELL_SCONCE.id]);
 assert.deepEqual(ids('balext-136'),[BELL_SCONCE.id]);
 assert.deepEqual(ids('wall sconces'),[BELL_SCONCE.id,MISSION_SCONCE.id,WHITE_LANTERN.id,GOOSENECK_SCONCE.id]);
 assert.deepEqual(ids('skivtofs'),[CERAMIC_PENDANT.id]);
 assert.deepEqual(ids('90596784'),[CERAMIC_PENDANT.id]);
 assert.deepEqual(ids('stockholm'),[STOCKHOLM.id]);
 assert.deepEqual(ids('light fixtures').sort(),lightingIds);
 assert.deepEqual(ids('chair bentwood'),[BENTWOOD_LISTING.id]);
 assert.deepEqual(ids('bentwod'),[BENTWOOD_LISTING.id]);
 assert.deepEqual(ids('couch'),ids('sofa'));
 assert.deepEqual(ids('desk chair'),ids('office chair'));
 assert.deepEqual(ids('loriece'),[EXECUTIVE_LISTING.id]);
 assert.deepEqual(ids('brown leather chair'),ids('leather chair brown'));
 for(const p of entries)assert.equal(ids(p.name)[0],p.id);
}
for(const page of [testHomeHtml,testChairsHtml,testSofasHtml,testTablesHtml,fixturesPage,outdoorPage]){assert(page.includes('const grouped=searchProducts(list,q,filtered)'));assert(page.includes('displayCount?collectionCards(grouped.groups)'));for(const [,code] of page.matchAll(/<script>([\s\S]*?)<\/script>/g))new (require('node:vm').Script)(code);}
assert(validCart({ids:[BENTWOOD_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([BENTWOOD_LISTING.id])),299);
assert(testHomeHtml.includes(BENTWOOD_LISTING.name));
assert.equal(BRANDED_PREVIEW[BENTWOOD_LISTING.id].source,BENTWOOD_PREVIEW);
const bentwoodSpecs=require("node:vm").runInNewContext("("+productSpecs.toString()+")(listing)",{listing:BENTWOOD_LISTING,esc:s=>String(s),licenceLink});
assert(bentwoodSpecs.includes(BENTWOOD_REAR_URL));
assert(bentwoodSpecs.includes(BENTWOOD_CAD_URL));
assert.equal(checkoutForm(browser,itemsFor([BENTWOOD_LISTING.id])).get('line_items[0][price]'),PRODUCTS[BENTWOOD_LISTING.id].price);
const bentwoodSession={...s,amount_total:299,metadata:{...s.metadata,items:BENTWOOD_LISTING.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(bentwoodSession,{has_more:false,data:[{price:{id:PRODUCTS[BENTWOOD_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert.equal(shopCollection(PATIO_CHAIR),'chairs');
assert(testHomeHtml.includes("p?.id==='"+FLOWS.id+"'?"+JSON.stringify(FLOWS.image)));assert.equal(shopCollection(SPOOL202),'sofas');assert.equal(productRoom(SPOOL202),'Outdoor');assert.equal(total(itemsFor([SPOOL202.id])),299);assert.equal(checkoutForm(browser,itemsFor([SPOOL202.id])).get('line_items[0][price]'),PRODUCTS[SPOOL202.id].price);assert(testHomeHtml.includes(SPOOL202.name));assert(!testHomeHtml.includes(PRODUCTS[SPOOL202.id].files[0].file));assert.equal(shopCollection(FLOWS),'sofas');assert.equal(productRoom(FLOWS),'Outdoor');assert.equal(total(itemsFor([FLOWS.id])),299);assert.equal(checkoutForm(browser,itemsFor([FLOWS.id])).get('line_items[0][price]'),PRODUCTS[FLOWS.id].price);assert.equal(PRODUCTS[FLOWS.id].files[0].size,36456294);assert(testHomeHtml.includes(FLOWS.name));assert(!testHomeHtml.includes(PRODUCTS[FLOWS.id].files[0].file));
assert.equal(productRoom(PATIO_CHAIR),'Outdoor');
assert.equal(productRoom(ANTINOMIA),'Dining');assert.equal(total(itemsFor([ANTINOMIA.id])),299);assert.equal(checkoutForm(browser,itemsFor([ANTINOMIA.id])).get('line_items[0][price]'),PRODUCTS[ANTINOMIA.id].price);assert(testHomeHtml.includes(ANTINOMIA.name));assert(!testHomeHtml.includes(PRODUCTS[ANTINOMIA.id].files[0].file));
assert.equal(productRoom(LYNCOHOME),'Living Room');assert.equal(shopCollection(LYNCOHOME),'tables');assert.equal(total(itemsFor([LYNCOHOME.id])),299);assert.equal(checkoutForm(browser,itemsFor([LYNCOHOME.id])).get('line_items[0][price]'),PRODUCTS[LYNCOHOME.id].price);assert(productSpecs(LYNCOHOME).includes('https://www.amazon.com/dp/B0FPQ864QH'));assert(testTablesHtml.includes(LYNCOHOME.name));
assert.equal(productRoom(CORVUS),'Outdoor');
assert.equal(total(itemsFor([CORVUS.id])),299);
assert.equal(checkoutForm(browser,itemsFor([CORVUS.id])).get('line_items[0][price]'),PRODUCTS[CORVUS.id].price);
assert(testHomeHtml.includes(CORVUS.name));
assert.equal(PRODUCTS[CORVUS.id].files[0].size,85995345);
assert(seoSitemap().includes(storeDomain+'/tables</loc>'));assert.equal(shopCollection(PATIO_TABLE),'tables');
assert.equal(shopCollection(SPOOL_SET),'');assert.equal(total(itemsFor([SPOOL_SET.id])),499);assert(validCart({ids:[SPOOL_SET.id],requestId:crypto.randomUUID()}));assert.deepEqual(uniqueFiles(itemsFor([SPOOL_SET.id])),uniqueFiles(itemsFor(SPOOL_SET.members)));assert.equal(checkoutForm(browser,itemsFor([SPOOL_SET.id])).get('line_items[0][price]'),PRODUCTS[SPOOL_SET.id].price);assert(testHomeHtml.includes(SPOOL_SET.name));assert.equal(previewAlt(SPOOL_SET),'Woven Outdoor Lounge Set, lounge chair and two-seat sofa reference views');for(const f of PRODUCTS[SPOOL_SET.id].files)assert(!testHomeHtml.includes(f.file));
assert.equal(shopCollection(PATIO_LISTING),'');
const storageCard=renderCover([{id:'cabinets-and-storage',items:storage}]);
assert(storageCard.includes('href="/cabinets-and-storage"')&&storageCard.includes('Cabinets &amp; Storage'));
assert(seoSitemap().includes(storeDomain+'/cabinets-and-storage</loc>'));
for(const item of storage){
 assert.equal(listingPath(item),'/cabinets-and-storage?product='+item.id);
 assert(storefront('',item.id).includes('href="'+storeDomain+productPath(item)+'"'));
}
const bookcaseCard=renderCover([{id:'bookcases',items:bookcases}]);
assert(bookcaseCard.includes('href="/bookcases"')&&!bookcaseCard.includes('data-add'));
assert(seoSitemap().includes(storeDomain+'/bookcases</loc>'));
const tableCard=renderCover([{id:'tables',items:tables}]);
assert(tableCard.includes('href="/tables"')&&!tableCard.includes('data-add'));
for(const html of [card,sofaCard,tableCard,bookcaseCard,storageCard,fixtureCard,decorativeCard,outdoorCard]){
 const slug=html.match(/href="\/([a-z-]+)"/)[1];
 const urls=[...html.matchAll(/src="(\/preview\/tiles\/[^"]+\.webp)"/g)].map(m=>m[1]);
 assert.equal(urls.length,2);
 for(const url of urls)assert(tileAssets.has(url),slug+' collection preview missing: '+url);
 assert.equal((html.match(/<img /g)||[]).length,2);
 assert(html.includes('CAD line drawing')&&html.includes('full-color model preview'));
 assert(html.indexOf('<h3>')<html.indexOf('<img '));
 assert(!html.includes('workflow-split-')&&!html.includes('format-views')&&!html.includes('data-add'));
}
assert.equal(previewAlt(LYNCOHOME),'Walnut Lift-Top Coffee Table, views with the top open and closed');
assert(testHomeHtml.includes('function previewAlt('));
assert(testChairsHtml.includes('alt="${esc(previewAlt(p))}"'));

assert(testHomeHtml.includes(CARVER_NERO.name));
assert.equal(total(itemsFor([CARVER_NERO.id])),299);
assert.equal(checkoutForm(browser,itemsFor([CARVER_NERO.id])).get('line_items[0][price]'),PRODUCTS[CARVER_NERO.id].price);
assert(testHomeHtml.includes(CARVER_TEAK.name));
assert.equal(total(itemsFor([CARVER_TEAK.id])),299);
assert.equal(checkoutForm(browser,itemsFor([CARVER_TEAK.id])).get('line_items[0][price]'),PRODUCTS[CARVER_TEAK.id].price);
assert.equal(total(itemsFor([PATIO_LISTING.id])),499);
assert.equal(total(itemsFor([PATIO_CHAIR.id,PATIO_TABLE.id])),598);
assert(testHomeHtml.includes(PATIO_CHAIR.name));
assert.equal(require('node:vm').runInNewContext(testHomeHtml.match(/const image=p=>.*?(?=;const safeJSON)/)[0]+';image(item)',{item:PATIO_CHAIR}),PATIO_CHAIR.image);
assert.equal(total(itemsFor([PATIO_CHAIR.id])),Math.round(PATIO_CHAIR.price*100));
assert.equal(checkoutForm(browser,itemsFor([PATIO_CHAIR.id])).get('line_items[0][price]'),PRODUCTS[PATIO_CHAIR.id].price);
assert(testHomeHtml.includes(PATIO_TABLE.name));
assert.equal(require('node:vm').runInNewContext(testHomeHtml.match(/const image=p=>.*?(?=;const safeJSON)/)[0]+';image(item)',{item:PATIO_TABLE}),PATIO_TABLE.image);
assert.equal(total(itemsFor([PATIO_TABLE.id])),Math.round(PATIO_TABLE.price*100));
assert.equal(checkoutForm(browser,itemsFor([PATIO_TABLE.id])).get('line_items[0][price]'),PRODUCTS[PATIO_TABLE.id].price);
assert(testHomeHtml.includes(PATIO_LISTING.name));
assert.equal(require('node:vm').runInNewContext(testHomeHtml.match(/const image=p=>.*?(?=;const safeJSON)/)[0]+';image(item)',{item:PATIO_LISTING}),PATIO_LISTING.image);
assert.equal(total(itemsFor([PATIO_LISTING.id])),Math.round(PATIO_LISTING.price*100));
assert.equal(checkoutForm(browser,itemsFor([PATIO_LISTING.id])).get('line_items[0][price]'),PRODUCTS[PATIO_LISTING.id].price);
assert(testHomeHtml.includes('17 transparent'));
assert(validCart({ids:[SOFA_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([SOFA_LISTING.id])),299);
assert(!isChair(SOFA_LISTING));
assert(testHomeHtml.includes(SOFA_LISTING.name));
assert.equal(checkoutForm(browser,itemsFor([SOFA_LISTING.id])).get('line_items[0][price]'),PRODUCTS[SOFA_LISTING.id].price);
const roundArmSession={...s,amount_total:299,metadata:{...s.metadata,items:ROUND_ARM_SOFA.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(roundArmSession,{has_more:false,data:[{price:{id:PRODUCTS[ROUND_ARM_SOFA.id].price},quantity:1,amount_total:299}]},browser));
const sofaSession={...s,amount_total:299,metadata:{...s.metadata,items:SOFA_LISTING.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(sofaSession,{has_more:false,data:[{price:{id:PRODUCTS[SOFA_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(validCart({ids:[SECTIONAL_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([SECTIONAL_LISTING.id])),299);
assert.equal(Math.round(SECTIONAL_LISTING.price*100),PRODUCTS[SECTIONAL_LISTING.id].amount);
assert(isSofa(SECTIONAL_LISTING));
assert(!isChair(SECTIONAL_LISTING));
assert(testHomeHtml.includes(SECTIONAL_LISTING.name));
assert(!testHomeHtml.includes(PRODUCTS[SECTIONAL_LISTING.id].files[0].file));
const sectionalSpecs=require("node:vm").runInNewContext("("+productSpecs.toString()+")(listing)",{listing:SECTIONAL_LISTING,esc:s=>String(s),licenceLink});
assert(sectionalSpecs.includes('/preview/stone-gray-cloud-sectional-views.jpg'));
assert(sectionalSpecs.includes('/preview/stone-gray-cloud-sectional-cad.jpg'));
assert.equal(checkoutForm(browser,itemsFor([SECTIONAL_LISTING.id])).get('line_items[0][price]'),PRODUCTS[SECTIONAL_LISTING.id].price);
const sectionalSession={...sofaSession,metadata:{...sofaSession.metadata,items:SECTIONAL_LISTING.id}};
assert(paid(sectionalSession,{has_more:false,data:[{price:{id:PRODUCTS[SECTIONAL_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(!paid(sectionalSession,{has_more:false,data:[{price:{id:PRODUCTS[SOFA_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(sectionalSpecs.includes('href="https://www.wayfair.com/furniture/pdp/latitude-run-oversized-sectional-couchesl-shape-cloud-sofa-with-ottomandeep-seat-couch-for-living-room-apartment-w122887054.html?piid=303596149"'));
assert(testHomeHtml.includes("p?.id==='stone-gray-cloud-sectional-with-ottoman'?"+JSON.stringify(SECTIONAL_LISTING.image)));
assert(sectionalSpecs.includes('Nine transparent views'));
assert.notEqual(PRODUCTS[SECTIONAL_LISTING.id].price,PRODUCTS[TUFTED_LISTING.id].price);
assert(validCart({ids:[CARAMEL_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([CARAMEL_LISTING.id])),299);
assert.equal(Math.round(CARAMEL_LISTING.price*100),PRODUCTS[CARAMEL_LISTING.id].amount);
assert.equal(shopCollection(CARAMEL_LISTING),'chairs');
assert(testChairsHtml.includes(CARAMEL_LISTING.name));
assert(!testChairsHtml.includes(PRODUCTS[CARAMEL_LISTING.id].files[0].file));
const caramelSpecs=require("node:vm").runInNewContext("("+productSpecs.toString()+")(listing)",{listing:CARAMEL_LISTING,esc:s=>String(s),licenceLink});
for(const spec of ['SKP','BLEND','FBX','OBJ','MTL','DXF','PNG','STL','3MF','/preview/caramel-tufted-mid-century-armchair-views.jpg','/preview/caramel-tufted-mid-century-armchair-cad.jpg','https://www.wayfair.com/','w004506059.html?piid=1174366874%2C1325374794','View the reference chair on Wayfair'])assert(caramelSpecs.includes(spec));
assert.equal(checkoutForm(browser,itemsFor([CARAMEL_LISTING.id])).get('line_items[0][price]'),PRODUCTS[CARAMEL_LISTING.id].price);
const caramelSession={...sofaSession,metadata:{...sofaSession.metadata,items:CARAMEL_LISTING.id}};
assert(!paid(caramelSession,{has_more:false,data:[{price:{id:PRODUCTS[SOFA_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(paid(caramelSession,{has_more:false,data:[{price:{id:PRODUCTS[CARAMEL_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(validCart({ids:[EXECUTIVE_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([EXECUTIVE_LISTING.id])),299);
assert.equal(Math.round(EXECUTIVE_LISTING.price*100),PRODUCTS[EXECUTIVE_LISTING.id].amount);
assert.equal(shopCollection(EXECUTIVE_LISTING),'chairs');
assert(testChairsHtml.includes(EXECUTIVE_LISTING.name));
assert(!testChairsHtml.includes(PRODUCTS[EXECUTIVE_LISTING.id].files[0].file));
const executiveSpecs=require("node:vm").runInNewContext("("+productSpecs.toString()+")(listing)",{listing:EXECUTIVE_LISTING,esc:s=>String(s),licenceLink});
for(const spec of ['SKP','BLEND','FBX','OBJ','MTL','DXF','PNG','STL','3MF','/preview/black-quilted-executive-chair-views.jpg','/preview/black-quilted-executive-chair-cad.jpg','https://www.wayfair.com/','w110110152.html?piid=268220829','View the reference chair on Wayfair'])assert(executiveSpecs.includes(spec));
assert.equal(checkoutForm(browser,itemsFor([EXECUTIVE_LISTING.id])).get('line_items[0][price]'),PRODUCTS[EXECUTIVE_LISTING.id].price);
const executiveSession={...sofaSession,metadata:{...sofaSession.metadata,items:EXECUTIVE_LISTING.id}};
assert(!paid(executiveSession,{has_more:false,data:[{price:{id:PRODUCTS[SOFA_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(paid(executiveSession,{has_more:false,data:[{price:{id:PRODUCTS[EXECUTIVE_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(validCart({ids:[TUFTED_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([TUFTED_LISTING.id])),299);
assert.equal(Math.round(TUFTED_LISTING.price*100),PRODUCTS[TUFTED_LISTING.id].amount);
assert(!isChair(TUFTED_LISTING));
assert(testHomeHtml.includes(TUFTED_LISTING.name));
assert(!testHomeHtml.includes(PRODUCTS[TUFTED_LISTING.id].files[0].file));
const tuftedSpecs=require("node:vm").runInNewContext("("+productSpecs.toString()+")(listing)",{listing:TUFTED_LISTING,esc:s=>String(s),licenceLink});
assert(tuftedSpecs.includes('/preview/cognac-tufted-sofa-views.jpg'));
assert(tuftedSpecs.includes('/preview/cognac-tufted-sofa-cad.jpg'));
assert.equal(checkoutForm(browser,itemsFor([TUFTED_LISTING.id])).get('line_items[0][price]'),PRODUCTS[TUFTED_LISTING.id].price);
const tuftedSession={...sofaSession,metadata:{...sofaSession.metadata,items:TUFTED_LISTING.id}};
assert(paid(tuftedSession,{has_more:false,data:[{price:{id:PRODUCTS[TUFTED_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(!paid(tuftedSession,{has_more:false,data:[{price:{id:PRODUCTS[SOFA_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(validCart({ids:[CLUB_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([CLUB_LISTING.id])),299);
assert(testHomeHtml.includes(CLUB_LISTING.name));
assert.equal(BRANDED_PREVIEW[CLUB_LISTING.id].source,CLUB_PREVIEW);
assert.equal(checkoutForm(browser,itemsFor([CLUB_LISTING.id])).get('line_items[0][price]'),PRODUCTS[CLUB_LISTING.id].price);
assert(validCart({ids:[CANE_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([CANE_LISTING.id])),299);
assert(testHomeHtml.includes(CANE_LISTING.name));
assert.equal(checkoutForm(browser,itemsFor([CANE_LISTING.id])).get('line_items[0][price]'),PRODUCTS[CANE_LISTING.id].price);
const sample=PRODUCTS.sample;assert(paid({...s,amount_total:0,metadata:{...s.metadata,items:'sample'},payment_status:'no_payment_required',payment_intent:null},{has_more:false,data:[{price:{id:sample.price},quantity:1,amount_total:0}]},browser));
const audited=activeAuditItems();assert(audited.length>0);assert(audited.every(p=>validCart({ids:[p.id],requestId:crypto.randomUUID()})));assert(!audited.some(p=>['marble','deco-wallpaper','london','frame','crest'].includes(p.id)));assert(audited.some(p=>p.id==='carved-scroll-pilaster-capital'));assert(!audited.some(p=>p.id==='metal-bundle'));assert(audited.some(p=>p.id==='gold'));assert(!seoSitemap().includes('/products/metal-bundle'));assert(itemsFor(['marble','deco-wallpaper']));
assert(!validCart({ids:['invalid'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['frame'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['crest'],requestId:crypto.randomUUID()}));assert(itemsFor(['frame','crest']));assert(!validCart({ids:['floral','floral'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['floral'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['wallpaper-bundle'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['textures'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['marble'],requestId:crypto.randomUUID()}));assert(itemsFor(['marble']));assert(!validCart({ids:['deco-wallpaper','metal-bundle'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['deco-wallpaper'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['deco-bundle'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['lamps'],requestId:crypto.randomUUID()}));for(const retired of ['deco','georgian','ornament','victorian']){assert(!validCart({ids:[retired],requestId:crypto.randomUUID()}));assert(itemsFor([retired]));}assert(!validCart({ids:['victorian-bundle'],requestId:crypto.randomUUID()}));assert(itemsFor(['lamps','victorian-bundle']));assert(validCart({ids:['gold'],requestId:crypto.randomUUID()}));assert(itemsFor(['deco-wallpaper','deco-bundle']));
const browserListings=JSON.parse(testHomeHtml.split('const SEED=')[1].split('; const live=')[0]);
assert.deepEqual(browserListings.filter(p=>p.bestValue).map(p=>p.id),bestBundle?[bestBundle.id]:[]);
const bundlePieces=[SPOOL201,SPOOL202,CHESTNUT_ARMCHAIR,CHESTNUT_LOVESEAT,CHESTNUT_SOFA];
assert.equal(bestValueBundle([...bundlePieces,SPOOL_SET,CHESTNUT_SET]),CHESTNUT_SET);
assert.equal(bestValueBundle([...bundlePieces,SPOOL_SET,{...CHESTNUT_SET,price:8.97}]),SPOOL_SET);
assert.equal(bestValueBundle([SPOOL_SET,SPOOL201]),null);
assert.equal(bestValueBundle([...bundlePieces,SPOOL_SET,{...CHESTNUT_SET,active:false}]),SPOOL_SET);
for(const p of browserListings.filter(p=>p.active)){
 assert(p.priceNote,'Missing price note for '+p.id);
 const formats=includedFormats(productSpecs(p,'data').groups);
 assert.equal(p.priceNote.includes('CAD'),formats.includes('DXF'),p.id);
}
for(const html of [testHomeHtml,testChairsHtml,testSofasHtml,testTablesHtml]){
 assert(html.includes('<strong>${price(p.price)}</strong></div>${priceNote(p)}'));
 assert(html===testHomeHtml?html.includes('</span><div class="bundle-actions">'):html.includes('</span>${priceNote(p)}<div class="bundle-actions">'));
}
for(const id of ['metal-bundle','railings','sample','london','victorian-bundle']){assert(!browserListings.some(p=>p.id===id));assert(!validCart({ids:[id],requestId:crypto.randomUUID()}));assert(itemsFor([id]));}
for(const id of ['marble','frame','crest','floral','wallpaper-bundle','textures','deco-wallpaper','deco-bundle','lamps','deco','georgian','ornament','victorian']){
 assert.equal(browserListings.find(item=>item.id===id)?.active,false);
}
for(const item of browserListings.filter(p=>p.active)){
 assert(validCart({ids:[item.id],requestId:crypto.randomUUID()}));
 assert.equal(Math.round(item.price*100),PRODUCTS[item.id].amount);
}
assert.equal(checkoutForm(browser,items).get('line_items[1][price]'),items[1].price);
const fake=async(m,p)=>p.startsWith('checkout/sessions?')?{data:[],has_more:false}:p==='account'?{id:ACCOUNT,charges_enabled:true}:p.startsWith('prices/')?(()=>{const x=Object.values(PRODUCTS).find(x=>x.price===p.slice(7));return{id:x.price,active:true,livemode:true,type:'one_time',unit_amount:x.amount,currency:'usd'}})():p.includes('/line_items')?lines:s;
assert(await preflight(Object.values(PRODUCTS),fake,async()=>true));await assert.rejects(()=>preflight(items,async()=>({id:'wrong'}),async()=>true));assert(await verify(id,browser,fake));assert(!await verify(id,'b'.repeat(64),fake));
const server=makeServer({configured:()=>true,enabled:()=>false,stripe:fake,checkFiles:async()=>true,openFile:async f=>{assert([armchairFile,...Object.values(SOFA_ART),CHAIR_PREVIEW,FLORAL_ARCHIVE_PREVIEW,WINGBACK_PREVIEW,CANE_PREVIEW,CLUB_PREVIEW,BENTWOOD_PREVIEW,BENTWOOD_REAR_PREVIEW,BENTWOOD_CAD_PREVIEW,...Object.values(CENTRAL_PREVIEWS)].includes(f));return new Response(Buffer.alloc(f.size,f===CHAIR_PREVIEW?11:f===WINGBACK_PREVIEW?33:22)).body}});await new Promise(r=>server.listen(0,'127.0.0.1',r));try{const base='http://127.0.0.1:'+server.address().port,headers={cookie:'sf_prod='+browser};assert.equal((await fetch(base+'/api/checkout',{method:'POST'})).status,503);assert.equal((await fetch(base+'/download?session_id='+id+'&file=0')).status,403);for(const [url,byte] of [[CANE_LISTING.image,22],[WINGBACK_LISTING.image,33],[CHAIR_LISTING.image,11],[FLORAL_ARCHIVE_LISTING.image,22],['/preview/amish-shaker-chair.jpg',11]]){
 const response=await fetch(base+url);
 assert.equal(response.status,200);
 assert.equal(new Uint8Array(await response.arrayBuffer())[0],byte);
}
for(const [url,f,type] of [...Object.entries(SOFA_ART).map(([u,f])=>[u,f,'image/jpeg']),[BENTWOOD_LISTING.image,BENTWOOD_PREVIEW,'image/jpeg'],[BENTWOOD_LEGACY_URL,BENTWOOD_PREVIEW,'image/jpeg'],[BENTWOOD_REAR_URL,BENTWOOD_REAR_PREVIEW,'image/jpeg'],[BENTWOOD_CAD_URL,BENTWOOD_CAD_PREVIEW,'image/png']]){
 const r=await fetch(base+url);assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),type);const data=Buffer.from(await r.arrayBuffer());if(localCards.has(url)){assert.deepEqual(data,localCards.get(url).bytes);assert.equal(data.readUInt16BE(),0xffd8)}else assert.equal(data.byteLength,f.size);
}
if(origin===storeDomain){
 const analyticsPayload=JSON.stringify({synthetic:true,type:'page_view',page:'storefront',utm_source:'pinterest',utm_medium:'organic',utm_campaign:'bentwood-chair',referrer:'internal'});
 const analyticsResp=await new Promise((resolve,reject)=>{const req=http.request(base+'/api/analytics',{method:'POST',headers:{host:new URL(storeDomain).host,origin:storeDomain,'user-agent':'StudioSupply-Synthetic-Monitor/1.0',cookie:'sf_internal=1','content-type':'application/json','content-length':Buffer.byteLength(analyticsPayload)}},res=>{const chunks=[];res.on('data',c=>chunks.push(c));res.on('end',()=>resolve({status:res.statusCode,data:Buffer.concat(chunks).toString()}));});req.on('error',reject);req.end(analyticsPayload)});
 assert.equal(analyticsResp.status,200);assert.deepEqual(JSON.parse(analyticsResp.data),{version:2,traffic_source:'pinterest',utm_source:'pinterest',utm_medium:'organic',utm_campaign:'bentwood-chair',referrer:'internal'});
}
for(const name of ['Chairs','Sofas','Tables','Bookcases','Cabinets & Storage','Light Fixtures','Outdoor Furniture']){
 const slug=name.toLowerCase().replace('&','and').replaceAll(' ','-');
 for(const suffix of ['','/']){
  const r=await fetch(base+'/'+slug+suffix);assert.equal(r.status,200);
  const body=await r.text();
  const expectedTitle=name==='Cabinets & Storage'?'Cabinets &amp; Storage 3D Models':name==='Outdoor Furniture'?'Outdoor Furniture 3D Models':name==='Light Fixtures'?'3D Light Fixtures for SketchUp':name==='Bookcases'?'3D Bookcase Models for SketchUp':'3D '+name.slice(0,-1)+' Models (SketchUp &amp; Blender)';
  assert(body.includes('<title>'+expectedTitle+' | Digital Design Supply</title>'));
  assert(body.includes('<h1>'+seoEscape(name)+'</h1>'));assert(body.includes('const collectionPage="'+slug+'";'));
  assert(!body.includes('data:image/webp;base64,'),'Unexpected inline catalog previews');
  assert(body.includes('${tileAttributes(p,index,columns)}'));
  if(suffix)continue;
  const tileSources=JSON.parse(body.match(/const tileSources=(.*);\n/)[1]);
  const items=publicListings.filter(p=>inCollection(p,slug));
  assert.deepEqual(Object.keys(tileSources).sort(),items.map(p=>p.id).sort());
  const attrs=require('node:vm').runInNewContext('('+tileAttributes.toString()+')',{tileSources,image:resolveCard,esc:seoEscape});
  for(const p of items){
   const tile=tileSources[p.id];
   assert(attrs(p,0,2).includes('loading="eager"'));
   assert(attrs(p,2,2).includes('loading="lazy"'));
   assert(attrs(p,3,3).includes('data-original="'+resolveCard(p)+'"'));
   assert(attrs(p,0,3).includes('width="'+tile.width+'" height="'+tile.height+'"'));
   assert.deepEqual(tileVariants.get(p.id).map(v=>v.width).sort((a,b)=>a-b),[192,336,512,672]);
   for(const variant of tileVariants.get(p.id)){
    assert(tile.srcset.includes(variant.src+' '+variant.width+'w'));
    const asset=await fetch(base+variant.src);
    assert.equal(asset.status,200);
    assert.equal(asset.headers.get('content-type'),'image/webp');
    const bytes=Buffer.from(await asset.arrayBuffer());
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
   }
  }
 }
}
assert.equal((await fetch(base+'/preview/tiles/unknown.webp')).status,404);
for(const suffix of ['','/']){
  const response=await fetch(base+'/decorative-details'+suffix);
  assert.equal(response.status,200);
  const detailHtml=await response.text();
  assert(detailHtml.includes('<h1>Decorative Details</h1>'));
  assert(detailHtml.includes('const collectionPage="decorative-details";'));
 }
{
 const response=await fetch(base+changelog.path);
 assert.equal(response.status,200);
 assert.equal(response.headers.get('strict-transport-security'),'max-age=31536000; includeSubDomains');
 const html=await response.text();
 assertHomeNav(html);
 assert(hasShopFooter(html));
 assert(html.includes('<link rel="canonical" href="'+storeDomain+changelog.path+'">'));
 assert(html.includes('<h1>'+changelog.heading+'</h1>'));
 const entries=html.match(/<article class="panel changelog">([\s\S]*?)<\/article>/)[1];
 const dates=[...entries.matchAll(/<time datetime="(\d{4}-\d{2}-\d{2})">([^<]+)<\/time>/g)];
 assert(dates.length);
 let previous='';
 for(const [,date,label] of dates){
  assert(!previous||date<previous);
  assert.equal(new Date(date).toISOString().slice(0,10),date);
  assert.equal(label,releaseDate.format(new Date(date)));
  previous=date;
 }
 const paths=[...entries.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]);
 const expected=[...publicListings.map(productPath),...seoCollections.map(g=>g.path)];
 assert.deepEqual(paths.sort(),expected.sort(),'Every live listing and collection must appear exactly once');
 const redirect=await fetch(base+changelog.path+'/',{redirect:'manual'});
 assert.equal(redirect.status,301);
 assert.equal(redirect.headers.get('strict-transport-security'),'max-age=31536000; includeSubDomains');
 assert.equal(redirect.headers.get('location'),changelog.path);
 // Compare both HTTP responses against the live catalogue, including bundles
 // and downloads that do not belong to a collection.
 for(const path of ['/sitemap.xml','/llms.txt']){
  const xml=path==='/sitemap.xml';
  const response=await fetch(base+path);
  assert.equal(response.status,200);
  assert.equal(response.headers.get('content-type'),(xml?'application/xml':'text/plain')+'; charset=utf-8');
  assert.match(response.headers.get('cache-control'),/no-cache/);
  const text=await response.text();
  const links=xml?/<loc>([^<]+)<\/loc>/g:/^- \[.*\]\(([^)]+)\)$/gm;
  const urls=[...text.matchAll(links)].map(m=>m[1]);
  const other=xml?['/','/custom-request',...infoPages.map(g=>g.path)]:['/#shop',changelog.path,comparison.path,comparison.warehouse.path,licence.path,...resources.pages.map(g=>g.path)];
  assert.deepEqual(urls.sort(),[...expected,...other].map(route=>storeDomain+route).sort(),path);
  assert.equal(new Set(urls).size,urls.length,path);
  if(xml){
   assert.deepEqual(Object.keys(versions).map(route=>storeDomain+route).sort(),urls);
   for(const [route,{lastmod}] of Object.entries(sitemapPages)){
    if(lastmod)assert.match(lastmod,/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
    const entry='<loc>'+storeDomain+route+'</loc>'+(lastmod?'<lastmod>'+lastmod+'</lastmod>':'');
    assert(text.includes(entry+'</url>'),route);
   }
   const proof=await fetch(base+sitemap.keyPath);
   assert.equal(proof.status,200);
   assert.equal(await proof.text(),sitemap.key);
  }else{
   assert(text.startsWith('# Digital Design Supply\n'));
   const bundles=text.split('\n## Bundles\n\n')[1]?.split('\n## ')[0]||'';
   for(const p of publicListings)assert.equal(bundles.includes(']('+storeDomain+productPath(p)+')'),p.kind==='bundle',p.id);
  }
  const tag=response.headers.get('etag');
  assert(tag);
  const head=await fetch(base+path,{method:'HEAD'});
  assert.equal(head.status,200);
  assert.equal(head.headers.get('etag'),tag);
  assert.equal(await head.text(),'');
  assert.equal((await fetch(base+path,{headers:{'If-None-Match':tag}})).status,304);
  assert.equal((await fetch(base+path,{headers:{'If-None-Match':'"older-catalogue"'}})).status,200);
 }
 const head=await fetch(base+changelog.path,{method:'HEAD'});
 assert.equal(head.status,200);
 assert.equal(head.headers.get('x-catalogue-day'),catalogueDay);
 assert.equal(head.headers.get('x-catalogue-revision'),process.env.RENDER_GIT_COMMIT||null);
 assert.equal(await head.text(),'');
}
{
 for(const [route,target] of [['/x','/?utm_source=x&utm_campaign=heycatch&utm_content=x'],['/4','/?utm_campaign=heycatch&utm_content=4']]){
  const short=await fetch(base+route,{redirect:'manual'});
  assert.equal(short.status,302);assert.equal(short.headers.get('location'),target);
 }
 const customResponse=await fetch(base+'/custom-request');
 assert(customResponse.headers.get('content-security-policy').includes(heycatch.scriptPolicy));
 const requestPage=await customResponse.text();
 for(const html of [requestPage,await (await fetch(base+'/')).text(),await (await fetch(base+comparison.path)).text()]){
  assert.equal(html.match(/analytics\.init\(/g)?.length,1);
  assert(html.slice(0,html.indexOf('</head>')).includes('https://esm.sh/@heycatch/sdk@'));
 }
 checkTitle(requestPage,'/custom-request');
 assertHomeNav(requestPage);
 assert(requestPage.includes('id="period-brief"')&&requestPage.includes('aria-describedby="period-brief"'));
 assert(requestPage.includes('year and setting')&&requestPage.includes('reference photos or drawings')&&requestPage.includes('mark any estimates'));
 assert(hasShopFooter(requestPage));
 assert(hasCompareNav(requestPage));
 const missing=await fetch(base+'/products/not-a-real-product',{headers:{Accept:'text/html'}});
 assert.equal(missing.status,404);
 assertHomeNav(await missing.text());
 const response=await fetch(base+comparison.path);
 assert.equal(response.status,200);
 const html=await response.text();
 assert(html.includes('<link rel="canonical" href="'+storeDomain+comparison.path+'">'));
 assert(html.includes('href="'+productPath(CHESTNUT_ARMCHAIR)+'"'));
 assert(html.includes(seoPrice(CHESTNUT_ARMCHAIR))&&html.includes('3dsky')&&html.includes('TurboSquid'));
 assert(!hasCompareNav(html));
 assert(html.includes('href="'+comparison.warehouse.path+'"'));
 const table=html.match(/<table class="formats"[^>]*>[\s\S]*?<\/table>/)[0];
 const rows=[...table.matchAll(/<tr><th scope="row">([^<]+)[\s\S]*?<\/th>(.*?)<\/tr>/g)];
 const cellsFor=html=>[...html.matchAll(/<td>(.*?)<\/td>/g)].map(m=>m[1].replace(/<[^>]*>/g,''));
 assert.deepEqual(rows.map(([,name,cells])=>[name,...cellsFor(cells)]),[
  ['Price',seoPrice(CHESTNUT_ARMCHAIR),'$7','$9'],
  ['SKP','Yes','Not listed','Not listed'],
  ['BLEND','Yes','Not listed','Yes'],
  ['FBX','Yes','Not listed','Yes'],
  ['OBJ','Yes','Yes','Yes'],
  ['DXF','Yes','Not listed','Not listed'],
  ['PNG','Yes','Not listed','Not listed']
 ]);
 const [faq]=readSchema(html);
 assert.equal(faq['@type'],'FAQPage');
 assert(faq.mainEntity.length>0);
 assert.equal(faq.mainEntity.length,(html.match(/<summary>/g)||[]).length);
 for(const q of faq.mainEntity){
  assert.equal(q['@type'],'Question');
  assert.equal(q.acceptedAnswer['@type'],'Answer');
  assert(html.includes('<summary>'+seoEscape(q.name)+'</summary><p>'+seoEscape(q.acceptedAnswer.text)+'</p>'));
 }
 const head=await fetch(base+comparison.path,{method:'HEAD'});
 assert.equal(head.status,200);
 assert.equal(await head.text(),'');
}
{
 const guide=comparison.warehouse;
 const response=await fetch(base+guide.path);
 assert.equal(response.status,200);
 const html=await response.text();
 assertHomeNav(html);
 assert(hasShopFooter(html)&&hasCompareNav(html));
 assert(html.includes('<link rel="canonical" href="'+storeDomain+guide.path+'">'));
 assert(html.includes('<h1>'+guide.heading+'</h1>'));
 assert(html.includes('href="'+productPath(CHESTNUT_ARMCHAIR)+'"'));
 assert(html.includes('$0')&&html.includes(seoPrice(CHESTNUT_ARMCHAIR)));
 assert(html.includes('PNG')&&html.includes('DXF')&&html.includes('href="/#reading-room"'));
 assert.doesNotMatch(html,retiredOffer);
 const head=await fetch(base+guide.path,{method:'HEAD'});
 assert.equal(head.status,200);
 assert.equal(await head.text(),'');
}
assert(seoRobots().includes('Allow: /download$\nDisallow: /download\n'));
const formatsPhoto=await fetch(base+'/preview/armchair-formats.webp');
assert.equal(formatsPhoto.status,200);
assert.equal(formatsPhoto.headers.get('content-type'),'image/webp');
assert.equal(Buffer.from(await formatsPhoto.arrayBuffer()).toString('ascii',8,12),'WEBP');
assert.equal(CARAMEL_LISTING.price,2.99);
const armchairResponse=await fetch(base+armchairPath+'?file=1');
assert.equal(armchairResponse.status,200);
assert.equal(armchairResponse.headers.get('content-disposition'),'attachment; filename="'+armchairName+'"');
assert.equal((await armchairResponse.arrayBuffer()).byteLength,armchairFile.size);
assert.equal((await fetch(base+'/free-sample')).status,410);
assert(!testHomeHtml.includes(armchairFile.file));
const bareDownload=await fetch(base+'/download');assert.equal(bareDownload.status,403);assert.equal(bareDownload.headers.get('x-robots-tag'),'noindex, nofollow');
const robotsResponse=await fetch(base+'/robots.txt');assert.equal(robotsResponse.status,200);assert((await robotsResponse.text()).includes('Sitemap: '+storeDomain+'/sitemap.xml'));
for(const route of ['/products/antinomia-dining-table','/products/corvus-oval-dining-table','/3d-furniture','/set-design-assets','/landscape-design-assets','/cad-drafting-assets','/products/antique-bronze-patio-chair']){
 const r=await fetch(base+route);assert.equal(r.status,200);const html=await r.text();assert(html.includes('href="'+storeDomain+route+'"'));assert(html.includes('<h1>'));assert(html.includes('application/ld+json'));
}
assert(validCart({ids:[SPOOL201.id],requestId:crypto.randomUUID()}));
assert.equal(shopCollection(SPOOL201),'chairs');
assert.equal(productRoom(SPOOL201),'Outdoor');
assert.equal(total(itemsFor([SPOOL201.id])),299);
assert.equal(checkoutForm(browser,itemsFor([SPOOL201.id])).get('line_items[0][price]'),PRODUCTS[SPOOL201.id].price);
assert(testHomeHtml.includes(SPOOL201.name));
assert.equal(PRODUCTS[SPOOL201.id].files[0].size,40634736);
assert(!testHomeHtml.includes(PRODUCTS[SPOOL201.id].files[0].file));
assert.equal((await fetch(base+'/products/cherry-slat-bookcase')).status,200);assert(productSpecs(CHERRY_SLAT).includes('w000812862.html?piid=1584435146'));assert.equal(total(itemsFor([CHERRY_SLAT.id])),299);assert.equal(checkoutForm(browser,itemsFor([CHERRY_SLAT.id])).get('line_items[0][price]'),PRODUCTS[CHERRY_SLAT.id].price);
assert.equal((await fetch(base+'/products/staggered-grid-bookcase')).status,200);assert(productSpecs(STAGGERED_GRID).includes('w110471784.html'));assert.equal(total(itemsFor([STAGGERED_GRID.id])),299);assert.equal(checkoutForm(browser,itemsFor([STAGGERED_GRID.id])).get('line_items[0][price]'),PRODUCTS[STAGGERED_GRID.id].price);
assert.equal((await fetch(base+'/products/eight-bay-walnut-bookcase')).status,200);assert(productSpecs(EIGHT_BAY).includes('w100562724.html'));assert.equal(total(itemsFor([EIGHT_BAY.id])),299);assert.equal(checkoutForm(browser,itemsFor([EIGHT_BAY.id])).get('line_items[0][price]'),PRODUCTS[EIGHT_BAY.id].price);
assert.equal((await fetch(base+'/products/geometric-half-moon-bookcase-set')).status,200);assert(productSpecs(HALF_MOON).includes('https://www.amazon.com/dp/B0GDFJB1BB'));assert.equal(total(itemsFor([HALF_MOON.id])),299);assert.equal(checkoutForm(browser,itemsFor([HALF_MOON.id])).get('line_items[0][price]'),PRODUCTS[HALF_MOON.id].price);
assert.equal((await fetch(base+'/products/sunmory-tree-bookcase')).status,200);assert(productSpecs(SUNMORY).includes('https://www.amazon.com/dp/B0C88XTSMM'));assert.equal(total(itemsFor([SUNMORY.id])),299);
assert.equal((await fetch(base+'/products/spool-201-outdoor-lounge-chair')).status,200);
assert(productSpecs(SPOOL201).includes('https://casadesigngroup.com/products/spool-201-lounge-chair'));
assert.equal(require('node:vm').runInNewContext(testHomeHtml.match(/const image=p=>.*?(?=;const safeJSON)/)[0]+';image(item)',{item:SPOOL201}),SPOOL201.image);
assert.equal(require('node:vm').runInNewContext(testHomeHtml.match(/const image=p=>.*?(?=;const safeJSON)/)[0]+';image(item)',{item:SUNMORY}),SUNMORY.image);
assert.equal((await fetch(base+'/products/marble')).status,404);
assert.equal((await fetch(base+'/products/not-a-real-product')).status,404);
const homeResponse=await fetch(base+'/');assert.equal(homeResponse.status,200);const recoveryHtml=await homeResponse.text();assert(recoveryHtml.includes('const collectionPage="";'));assert(recoveryHtml.includes('_preview_retry'));
const firstPreview=await fetch(base+SOFA_LISTING.image);assert.equal(firstPreview.status,200);const firstBytes=Buffer.from(await firstPreview.arrayBuffer());const cacheEtag=firstPreview.headers.get('etag');
const secondPreview=await fetch(base+SOFA_LISTING.image+'?retry=1');assert.equal(secondPreview.headers.get('x-preview-cache'),'HIT');assert.deepEqual(Buffer.from(await secondPreview.arrayBuffer()),firstBytes);
assert.equal((await fetch(base+SOFA_LISTING.image,{headers:{'If-None-Match':cacheEtag}})).status,304);
for(const step of ['board','model','render','cad']){
 for(const size of ['-small','']){
  const path='/promo/reading-room-'+step+size+'.webp';
  if(!size)assert(testHomeHtml.includes('src="'+path+'"'));
  const response=await fetch(base+path);
  assert.equal(response.status,200);
  assert.equal(response.headers.get('content-type'),'image/webp');
  assert.equal(Buffer.from(await response.arrayBuffer()).toString('ascii',8,12),'WEBP');
 }
}
for(const asset of ['dds-promo-wide','dds-promo-tall','dds-reel']){
 const url=base+'/promo/'+asset+'.mp4';
 const meta=await fetch(url,{method:'HEAD'});
 assert.equal(meta.status,200);
 assert.equal(meta.headers.get('content-type'),'video/mp4');
 const first=await fetch(url,{headers:{Range:'bytes=0-11'}});
 assert.equal(first.status,206);
 assert.equal(first.headers.get('content-range'),'bytes 0-11/'+meta.headers.get('content-length'));
 assert.equal(Buffer.from(await first.arrayBuffer()).toString('ascii',4,8),'ftyp');
 assert.equal((await fetch(url,{headers:{Range:'bytes=999999999-'}})).status,416);
}
assert.equal((await fetch(base+'/promo/production.cjs')).status,404);
const headPreview=await fetch(base+SOFA_LISTING.image,{method:'HEAD'});assert.equal(headPreview.status,200);assert.equal(headPreview.headers.get('content-length'),String(firstBytes.length));
for(const item of [CARAMEL_CLUB,GREEN_BARREL,HIGH_BACK_SWIVEL,BLACK_MESH_CHAIR,PINE_BEDSIDE,OVAL_VANITY,OAK_CONSOLE,PINE_CONSOLE,WALNUT_DIVIDER,STEEL_PINE_BOOKCASE,NARROW_STEEL_PINE_BOOKCASE,WAVE_CREDENZA,MANGO_CONSOLE,STEEL_PINE_MEDIA,STEEL_PINE_SET,CREAM_CHAISE,HONEY_ACACIA,GOOSENECK_SCONCE,WHITE_LANTERN,BELL_SCONCE,MISSION_SCONCE,ASH_TABLE_200,CERAMIC_PENDANT,DOCKSTA,ASH_PENDANT,STOCKHOLM,LAUTERS,ROUND_ARM_SOFA,BONDHOLMEN_LOVESEAT,BONDHOLMEN_ARMCHAIR,EUCALYPTUS_TABLE,RECTANGULAR_EUCALYPTUS,ASH_PADDED_CHAIR,CURVED_ASH_CHAIR,WOVEN_RATTAN_ARMCHAIR,ACACIA_RECLINER,CARAMEL_LISTING,CHAIR_LISTING,SOFA_LISTING]){
 const url='/'+shopCollection(item)+'?product='+item.id;
 const page=await (await fetch(base+url+'&utm_source=facebook')).text();
 assert(page.includes('<meta property="og:url" content="'+storeDomain+url+'">'));
 const imagePath=previewUrl(item.id,'/social/'+item.id+'.jpg');
 assert(page.includes('<meta property="og:image" content="'+storeDomain+imagePath+'">'));
 const social=await fetch(base+imagePath);
 assert.equal(social.status,200);assert.equal(social.headers.get('content-type'),'image/jpeg');
 assert.equal(Buffer.from(await social.arrayBuffer()).readUInt16BE(0),0xffd8);
}
assert(!(await (await fetch(base+'/?product=marble')).text()).includes('property="og:url"'));
assert.equal((await fetch(base+'/social/marble.jpg')).status,404);
const floral=await fetch(base+'/preview/branded/floral-archive.svg');
assert.equal(floral.status,200);
assert((await floral.text()).includes('data:image/jpeg;base64,FhYW'));
const touch=await fetch(base+'/apple-touch-icon.png');assert.equal(touch.status,200);assert.equal(touch.headers.get('content-type'),'image/png');
 const touchBytes=Buffer.from(await touch.arrayBuffer());assert.equal(touchBytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(touchBytes.readUInt32BE(16),180);assert.equal(touchBytes.readUInt32BE(20),180);
 const touchHead=await fetch(base+'/apple-touch-icon.png',{method:'HEAD'});assert.equal(touchHead.status,200);assert.equal(Number(touchHead.headers.get('content-length')),touchBytes.length);
 for(const name of brandAssets.keys()){
 const r=await fetch(base+name);assert.equal(r.status,200);assert(r.headers.get('content-type').startsWith('image/svg+xml'));assert((await r.text()).includes('<title>Digital Design Supply</title>'));
}
const termsResponse=await fetch(base+licence.path);
assert.equal(termsResponse.status,200);
const termsHtml=await termsResponse.text();
assert.equal(termsHtml.match(/<section>/g).length,3);
assert(termsHtml.includes('id="refunds"'));
assert.deepEqual(readSchema(termsHtml),[policyOrg]);
assert(termsHtml.includes(importPromise)&&termsHtml.includes(maxAge/86400+' days after checkout'));
assert(termsHtml.includes('email address used at checkout')&&termsHtml.includes('Anyone with access to that inbox can download the files'));
assert(termsHtml.includes('We don’t currently offer multi-user access.')&&!termsHtml.includes('ask us about shared access'));
assert(termsHtml.includes('href="/feedback"'));
assert.equal((await fetch(base+licence.path,{method:'HEAD'})).status,200);
for(const page of [testChairsHtml,testSofasHtml,testHomeHtml,await (await fetch(base+'/feedback')).text(),await (await fetch(base+'/recover')).text()]){
 assertHomeNav(page);
 assert(hasShopFooter(page));
 assert(page.includes('src="/dds-logo.svg"'));assert(page.includes('href="/dds-mark.svg"'));assert(page.includes('<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">'));assert(!/Studio Supply|>SS<|STUDIO SUPPLY/.test(page));
}
for (const chair of chairs.filter(p=>Object.hasOwn(BRANDED_PREVIEW,p.id))){
 const r=await fetch(base+'/preview/branded/'+chair.id+'.svg');assert.equal(r.status,200);
 const image=await r.text();assert(image.includes('DIGITAL DESIGN SUPPLY'));assert(image.includes('data:image/jpeg;base64,'));
}
assert.equal((await fetch(base+'/preview/branded/other.svg')).status,404);
for(const p of fixtures){
 const r=await fetch(base+lightFixtureCovers[p.id]);
 assert.equal(r.status,200);
 assert.match(r.headers.get('content-type'),/^image\/svg\+xml/);
 const svg=await r.text();
 assert(svg.includes('viewBox=')&&svg.includes('data:image/webp;base64,'));
 const legacy=await fetch(base+'/?product='+p.id);
 assert.equal(legacy.status,200);
 const legacyHtml=await legacy.text();
 assert(legacyHtml.includes('<link rel="canonical" href="'+storeDomain+productPath(p)+'">'));
 assert(legacyHtml.includes('<meta property="og:url" content="'+storeDomain+'/light-fixtures?product='+p.id+'">'));
}
for(const p of bookcases){
 const response=await fetch(base+'/preview/bookcase-collection/'+p.id+'.svg?v=1');
 assert.equal(response.status,200);
 assert((await response.text()).includes('viewBox="'+BOOKCASE_COLLECTION_CROPS[p.id].crop.join(' ')+'"'));
}
assert.equal((await fetch(base+'/preview/bookcase-collection/other.svg')).status,404);
for(const p of tables){
 const response=await fetch(base+'/preview/table-collection/'+p.id+'.svg?v='+(p.id===DOCKSTA.id?2:1));
 assert.equal(response.status,200);
 assert((await response.text()).includes('viewBox="'+TABLE_COLLECTION_CROPS[p.id].crop.join(' ')+'"'));
}
assert.equal((await fetch(base+'/preview/table-collection/other.svg')).status,404);
for(const p of sofas){
 const response=await fetch(base+'/preview/sofa-collection/'+p.id+'.svg?v=1');assert.equal(response.status,200);assert(response.headers.get('content-type').startsWith('image/svg+xml'));
 const svg=await response.text();assert(svg.includes('viewBox="'+SOFA_COLLECTION_CROPS[p.id].crop.join(' ')+'"'));assert(svg.includes('xlink:href="data:image/'+(SOFA_COLLECTION_CROPS[p.id].tile?'webp':'jpeg')+';base64,'));
}
assert.equal((await fetch(base+'/preview/sofa-collection/other.svg')).status,404);
// All public preview requests share the per-server verified raw byte cache.
for(const id of ['gold','marble']){const r=await fetch(base+'/preview/catalog/'+id+'.webp');assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');assert.equal((await r.arrayBuffer()).byteLength,CENTRAL_PREVIEWS[id].size)};assert.equal((await fetch(base+'/preview/catalog/other.webp')).status,404);assert.equal((await fetch(base+'/preview/branded/london.svg')).status,404);assert.equal((await fetch(base+'/preview/catalog/metal-bundle.webp')).status,404);for(const retired of ['metal-bundle','railings','sample']){for(const route of ['/preview/branded/'+retired+'.svg','/products/'+retired,'/social/'+retired+'.jpg'])assert.equal((await fetch(base+route)).status,404)}assert.equal((await fetch(base+'/free-sample')).status,410);const ret=await fetch(base+'/checkout/return?session_id='+id,{headers});assert.equal(ret.status,200);const html=await ret.text();assert(html.includes('Digital_Design_Supply_Floral_Wallpaper_Part_2.zip'));assert(!html.includes('Stagefold_Floral_Wallpaper_Part_2.zip'));assert(html.includes('/recover#'));const recovered=await fetch(base+'/checkout/return?session_id='+id,{headers:{cookie:'sf_recovery='+token}});assert.equal(recovered.status,200);assert.equal((await fetch(base+'/checkout/return?session_id='+id,{headers:{cookie:'sf_recovery='+signRecovery('cs_live_other',exp)}})).status,403);assert.equal((await fetch(base+'/checkout/return?session_id='+id,{headers:{cookie:'sf_prod='+'b'.repeat(64)}})).status,403);assert.equal((await fetch(base+'/download?session_id='+id+'&file=999',{headers})).status,404)}finally{await new Promise(r=>server.close(r))}const sampleSession={...s,amount_total:0,metadata:{...s.metadata,items:'sample'},payment_status:'no_payment_required',payment_intent:null};const sampleLines={has_more:false,data:[{price:{id:sample.price},quantity:1,amount_total:0}]};const fixture=Buffer.alloc(sample.files[0].size);fixture.writeUInt32LE(0x04034b50);let reads=0;const fixtureServer=makeServer({configured:()=>true,enabled:()=>false,stripe:async(m,p)=>p.startsWith('checkout/sessions?')?{data:[],has_more:false}:p.includes('/line_items')?sampleLines:sampleSession,checkFiles:async()=>true,openFile:async(f)=>{assert.equal(f.file,sample.files[0].file);reads++;return new Response(fixture).body}});await new Promise(r=>fixtureServer.listen(0,'127.0.0.1',r));try{const url='http://127.0.0.1:'+fixtureServer.address().port+'/download?session_id='+id+'&file=0';assert.equal((await fetch(url)).status,403);assert.equal(reads,0);const response=await fetch(url,{headers:{cookie:'sf_prod='+browser}});assert.equal(response.status,200);assert.equal(response.headers.get('content-disposition'),'attachment; filename="Digital_Design_Supply_Archive.zip"');assert.equal(response.headers.get('content-length'),String(fixture.length));assert.deepEqual(Buffer.from(await response.arrayBuffer()),fixture);assert.equal(reads,1);const direct=await fetch('http://127.0.0.1:'+fixtureServer.address().port+'/free-sample?file=999&product=floral');assert.equal(direct.status,410);assert.equal(reads,1)}finally{await new Promise(r=>fixtureServer.close(r))}const wb=PRODUCTS[WINGBACK_LISTING.id], wbSession={...s,amount_total:wb.amount,metadata:{...s.metadata,items:wb.id},payment_intent:{...s.payment_intent,amount_received:wb.amount}},wbLines={has_more:false,data:[{price:{id:wb.price},quantity:1,amount_total:wb.amount}]};const wbFixture=Buffer.alloc(wb.files[0].size);wbFixture.writeUInt32LE(0x04034b50);let wbReads=0;
wbSession.customer_details={email:'buyer@example.test'};
let deliveryWrites=0;
const wbCall=async(m,p,form)=>{
 if(p==='account')return {email:'owner@example.test'};
 if(p.startsWith('checkout/sessions?'))return {data:[wbSession],has_more:false};
 if(p.includes('/line_items'))return wbLines;
 if(m==='POST'){
  assert.equal(p,'checkout/sessions/'+id);
  const day=form.get('metadata[dds_delivered_0]');
  assert.match(day,/^\d{4}-\d{2}-\d{2}$/);
  wbSession.metadata.dds_delivered_0=day;
  deliveryWrites++;
 }
 return wbSession;
};
const wbServer=makeServer({configured:()=>true,enabled:()=>false,stripe:wbCall,checkFiles:async()=>true,openFile:async f=>{assert.equal(f.file,wb.files[0].file);wbReads++;return new Response(wbFixture).body}});await new Promise(r=>wbServer.listen(0,'127.0.0.1',r));try{const url='http://127.0.0.1:'+wbServer.address().port+'/download?session_id='+id+'&file=0';assert.equal((await fetch(url)).status,403);assert.equal(wbReads,0);const response=await fetch(url,{headers:{cookie:'sf_prod='+browser}});assert.equal(response.status,200);assert.equal(response.headers.get('content-length'),String(wbFixture.length));assert.deepEqual(Buffer.from(await response.arrayBuffer()),wbFixture);assert.equal(wbReads,1);
const again=await fetch(url,{headers:{cookie:'sf_prod='+browser}});
await again.arrayBuffer();
assert.equal(deliveryWrites,1);
const home=await (await fetch(new URL('/',url))).text();
assert(!home.includes('class="shop-deliveries"')); // published only after the week closes
assert(!home.includes('buyer@example.test')&&!home.includes('dds_delivered_0'));
}finally{await new Promise(r=>wbServer.close(r))}console.log('Wingback mocked paid download and anonymous denial verified');const originalFetch=globalThis.fetch;try{let attempts=0;globalThis.fetch=async()=>{attempts++;return new Response('',{status:attempts===1?503:200})};assert.equal((await upstream('test','https://example.invalid',{})).status,200);assert.equal(attempts,2);attempts=0;globalThis.fetch=async()=>{attempts++;return new Response('',{status:403})};assert.equal((await upstream('test','https://example.invalid',{})).status,403);assert.equal(attempts,1)}finally{globalThis.fetch=originalFetch}console.log('Transient upstream retry and authorization denial tests passed');console.log('Mock authorized download byte-for-byte verified; unauthorized request denied before storage access');console.log('Production checkout mocked security tests passed: '+Object.keys(PRODUCTS).length+' prices, '+uniqueFiles(Object.values(PRODUCTS)).length+' files, bundles, free order, paid/unpaid, wrong browser, expired order and invalid file index (no real payments or downloads).')}
// Verify the published formats against the ZIP directory without extracting customer files.
async function auditChair(token,listing=CHAIR_LISTING,preview=CHAIR_PREVIEW){
 const f=PRODUCTS[listing.id].files[0];
 await checkFile(preview,token);
 const r=await fetch('https://content.dropboxapi.com/2/files/download',{method:'POST',headers:{Authorization:'Bearer '+token,'Dropbox-API-Arg':JSON.stringify({path:f.file}),Range:'bytes=-65536'},signal:AbortSignal.timeout(20000)});
 if(!r.ok)throw Error('Chair ZIP unavailable');
 const bytes=Buffer.from(await r.arrayBuffer());
 const end=bytes.lastIndexOf(Buffer.from('504b0506','hex'));
 if(end<0)throw Error('Missing ZIP directory');
 let offset=end-bytes.readUInt32LE(end+12);
 const formats=new Set();
 for(let i=0;i<bytes.readUInt16LE(end+10);i++){
  if(bytes.readUInt32LE(offset)!==0x02014b50)throw Error('Invalid ZIP entry');
  const n=bytes.readUInt16LE(offset+28);
  const ext=path.extname(bytes.toString('utf8',offset+46,offset+46+n)).toLowerCase();
  if(ext)formats.add(ext);
  offset+=46+n+bytes.readUInt16LE(offset+30)+bytes.readUInt16LE(offset+32);
 }
 console.log(listing.name+' ZIP formats verified',Array.from(formats).filter(x=>/^[.][a-z0-9]{1,8}$/.test(x)).sort().join(','));
}
// The startup audit must use the same eligibility rule as new checkout.
// Retired standalone listings stay available for verification of historical orders;
// bundle dependencies are included through each eligible bundle's private files.
function activeAuditItems(){return Object.values(PRODUCTS).filter(p=>validCart({ids:[p.id],requestId:crypto.randomUUID()}))}
async function auditActiveStorage(files){
 const token=await dropboxToken();
 for(let i=0;i<files.length;i+=4){
  await Promise.all(files.slice(i,i+4).map(async f=>{
   try{await checkFile(f,token)}catch(e){
    const ids=activeAuditItems().filter(p=>p.files.some(x=>x.file===f.file)).map(p=>p.id);
    console.error('Digital Design Supply active catalog metadata failure for '+ids.join(', ')+': '+(/^(Dropbox metadata failed HTTP [0-9]{3}|Delivery file mismatch)$/.test(e.message)?e.message:'network or response error'));
    throw e;
   }
  }));
 }
 return token;
}
async function auditDelivery(){try{const items=activeAuditItems();await preflight(items,stripe,auditActiveStorage);console.log('Stagefold catalog startup audit: '+items.length+' live prices and '+uniqueFiles(items).length+' private file metadata records verified (checkout-eligible catalog including bundle dependencies)');
const token=await dropboxToken();await Promise.all(Object.values(CENTRAL_PREVIEWS).map(f=>checkFile(f,token)));console.log('Centralized catalog preview metadata verified: '+Object.keys(CENTRAL_PREVIEWS).length+' images');auditChair(token).catch(()=>console.error('Chair ZIP directory or preview check failed'));auditChair(token,BENTWOOD_LISTING,BENTWOOD_PREVIEW).catch(()=>console.error('Bentwood chair ZIP directory or preview check failed'));await Promise.all([BENTWOOD_REAR_PREVIEW,BENTWOOD_CAD_PREVIEW].map(f=>checkFile(f,token)));console.log('Bentwood chair secondary preview metadata verified');
await Promise.all([auditChair(token,SOFA_LISTING,SOFA_PREVIEW),checkFile(SOFA_CAD_PREVIEW,token),checkFile(SOFA_VIEWS_PREVIEW,token)]);
console.log('Cognac sofa previews and download verified');
await Promise.all([auditChair(token,SECTIONAL_LISTING,SECTIONAL_REFERENCE),checkFile(SECTIONAL_CAD,token),checkFile(SECTIONAL_VIEWS,token)]);
console.log('Stone gray sectional previews and download verified');
await Promise.all([auditChair(token,TUFTED_LISTING,TUFTED_REFERENCE),checkFile(TUFTED_CAD,token),checkFile(TUFTED_VIEWS,token)]);
console.log('Cognac tufted sofa previews and download verified');
await Promise.all([auditChair(token,EXECUTIVE_LISTING,EXECUTIVE_REFERENCE),checkFile(EXECUTIVE_CAD,token),checkFile(EXECUTIVE_VIEWS,token)]);
console.log('Black quilted executive chair previews and download verified');
await Promise.all([auditChair(token,CARAMEL_LISTING,CARAMEL_REFERENCE),checkFile(CARAMEL_CAD,token),checkFile(CARAMEL_VIEWS,token)]);
console.log('Caramel tufted armchair previews and download verified');
auditChair(token,CLUB_LISTING,CLUB_PREVIEW).catch(()=>console.error('Club chair ZIP directory or preview check failed'));auditChair(token,CANE_LISTING,CANE_PREVIEW).catch(()=>console.error('Cane chair ZIP directory or preview check failed'));auditChair(token,WINGBACK_LISTING,WINGBACK_PREVIEW).catch(()=>console.error('Wingback ZIP directory or preview check failed'));for(const f of uniqueFiles(items)){const r=await fetch('https://content.dropboxapi.com/2/files/download',{method:'POST',headers:{Authorization:'Bearer '+token,'Dropbox-API-Arg':JSON.stringify({path:f.file}),Range:'bytes=0-7'},signal:AbortSignal.timeout(15000)});if(!r.ok||!r.body)throw Error('Dropbox content read failed HTTP '+r.status);try{const meta=JSON.parse(r.headers.get('dropbox-api-result')||'{}');if(meta.id!==f.file||meta.name!==f.filename||meta.size!==f.size)throw Error('File identity mismatch');const reader=r.body.getReader();try{let bytes=Buffer.alloc(0);while(bytes.length<8){const part=await reader.read();if(part.done)break;bytes=Buffer.concat([bytes,Buffer.from(part.value).subarray(0,8-bytes.length)])}if(f.filename.endsWith('.zip')?(bytes.length<4||bytes.readUInt32LE(0)!==0x04034b50):!bytes.equals(Buffer.from([137,80,78,71,13,10,26,10])))throw Error('File signature mismatch');}finally{await reader.cancel()}}finally{if(!r.body.locked)await r.body.cancel()}}
console.log('Stagefold catalog startup audit: '+uniqueFiles(items).length+' private file content signatures verified (first eight bytes only)');
const base='http://127.0.0.1:'+(Number(process.env.PORT)||10000);const health=await (await fetch(base+'/healthz')).json();const denial=await fetch(base+'/download?session_id=cs_live_invalid&file=0');console.log('Stagefold running server audit: production checkout enabled='+String(health.checkoutEnabled===true)+'; anonymous download HTTP '+denial.status);
}catch(e){console.error('Stagefold full catalog startup audit failed: '+(/^(Dropbox (token exchange|metadata|content read) failed HTTP [0-9]{3}|Delivery file mismatch|File identity mismatch|File signature mismatch|Stripe configuration mismatch|Stripe request failed: [0-9]{3})$/.test(e.message)?e.message:'network or response error'))}}
if(require.main===module){if(process.argv.includes('--self-test'))selfTest().catch(e=>{console.error(e);process.exitCode=1});else{const server=makeServer().listen(Number(process.env.PORT)||10000,'0.0.0.0');auditDelivery().finally(()=>server.warmPublicPreviews().catch(()=>console.warn('Public preview cache warmup failed')));loadAnalyticsGeo();const geoTimer=setInterval(loadAnalyticsGeo,3600000);geoTimer.unref()}}


