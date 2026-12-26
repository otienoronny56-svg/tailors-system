-- Replace AI-generated blog cover images with verified real photography hosted on www.tailors.co.ke
-- Safe and idempotent: updates only by exact slug.

UPDATE public.blogs
SET image_url = 'https://www.tailors.co.ke/assets/open_suit_mannequin.jpg',
    updated_at = NOW()
WHERE slug = 'sustainable-fashion-future-kenyan-tailoring';

UPDATE public.blogs
SET image_url = 'https://www.tailors.co.ke/corporate/web/pexels-kazys-photography-2151238955-31882325.jpg',
    updated_at = NOW()
WHERE slug = 'choosing-perfect-fabric-bespoke-suit-nairobi';

UPDATE public.blogs
SET image_url = 'https://www.tailors.co.ke/assets/open_corporate_exec.jpg',
    updated_at = NOW()
WHERE slug = 'mastering-stitch-and-styles-tutorial';

UPDATE public.blogs
SET image_url = 'https://www.tailors.co.ke/corporate/web/pexels-jeimedia-38499734.jpg',
    updated_at = NOW()
WHERE slug = 'top-5-african-print-trends-2026';

UPDATE public.blogs
SET image_url = 'https://www.tailors.co.ke/corporate/web/pexels-arc-touche-1884694748-35685913.jpg',
    updated_at = NOW()
WHERE slug = 'future-of-fashion-tech-nairobi';

UPDATE public.blogs
SET image_url = 'https://www.tailors.co.ke/assets/open_suit_unsplash1.jpg',
    updated_at = NOW()
WHERE slug = 'business-trip-sourcing-fabrics-east-africa';

UPDATE public.blogs
SET image_url = 'https://www.tailors.co.ke/assets/open_comms_wm.jpg',
    updated_at = NOW()
WHERE slug = 'best-tailor-shop-software-kenya';

UPDATE public.blogs
SET image_url = 'https://www.tailors.co.ke/assets/open_tailor_measuring.jpg',
    updated_at = NOW()
WHERE slug = 'pen-paper-vs-tailor-shop-software';

UPDATE public.blogs
SET image_url = 'https://www.tailors.co.ke/corporate/web/pexels-arc-touche-1884694748-35685912.jpg',
    updated_at = NOW()
WHERE slug = '7-must-have-features-tailor-shop-software';
