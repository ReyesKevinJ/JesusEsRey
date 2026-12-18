insert into public.pages (slug, title, status, seo_title, seo_description, published_at)
values
  ('home', 'Inicio', 'published', 'Jesús es Rey', 'Iglesia cristiana en Corrientes, Argentina. Un lugar para conocer a Jesús y caminar juntos.', now()),
  ('about', 'Quiénes somos', 'published', 'Quiénes somos', 'Conocé la historia y el corazón de Jesús es Rey, una iglesia cristiana en Corrientes.', now()),
  ('beliefs', 'Nuestra fe', 'published', 'Nuestra fe', 'Misión, visión, valores e historia de la iglesia Jesús es Rey.', now()),
  ('contact', 'Contacto', 'published', 'Contacto', 'Dirección y canales de contacto de Jesús es Rey en Corrientes.', now()),
  ('giving', 'Ofrendas y diezmos', 'published', 'Ofrendas y diezmos', 'Información para ofrendar y diezmar en Jesús es Rey.', now()),
  ('news', 'Novedades', 'published', 'Novedades', 'Anuncios y novedades de la iglesia Jesús es Rey.', now()),
  ('schedule', 'Reuniones y eventos', 'published', 'Reuniones y eventos', 'Horarios de reuniones y próximos eventos de Jesús es Rey en Corrientes.', now()),
  ('gallery', 'Galería', 'published', 'Galería', 'Fotos y momentos de la comunidad Jesús es Rey.', now()),
  ('devotionals', 'Devocionales', 'published', 'Devocionales', 'Devocionales y reflexiones para fortalecer tu fe.', now()),
  ('privacy', 'Privacidad', 'published', 'Privacidad', 'Información sobre el tratamiento de datos personales en el sitio de Jesús es Rey.', now())
on conflict (slug) do nothing;

insert into public.page_sections (page_id, key, type, title, content, sort_order, is_visible)
select p.id, v.key, 'text', v.title, jsonb_build_object('body', v.body), v.sort_order, true
from public.pages p
join (values
  ('home'::text, 'intro'::text, 'Un lugar para conocer a Jesús'::text, 'Somos una comunidad cristiana en Corrientes. Queremos recibirte con los brazos abiertos y compartir la esperanza que encontramos en Cristo.'::text, 0),
  ('about'::text, 'intro'::text, 'Una comunidad con Jesús en el centro'::text, 'Jesús es Rey es una iglesia cristiana en Corrientes, Argentina. Aquí compartiremos nuestra historia, identidad y el corazón de la casa.'::text, 0),
  ('about'::text, 'historia'::text, 'Nuestra historia'::text, 'En esta sección compartiremos la historia de la iglesia y el testimonio de la comunidad.'::text, 1),
  ('about'::text, 'casa'::text, 'Nuestra casa'::text, 'Un lugar abierto para adorar a Dios y crecer en comunidad.'::text, 2),
  ('beliefs'::text, 'intro'::text, 'Misión, visión y valores'::text, 'Creemos en Jesús y en el poder de su Palabra. Aquí compartiremos la misión, visión, valores e historia de la iglesia.'::text, 0),
  ('beliefs'::text, 'mision'::text, 'Misión'::text, 'Contenido editable desde el panel.'::text, 1),
  ('beliefs'::text, 'vision'::text, 'Visión'::text, 'Contenido editable desde el panel.'::text, 2),
  ('beliefs'::text, 'valores'::text, 'Valores'::text, 'Contenido editable desde el panel.'::text, 3),
  ('contact'::text, 'intro'::text, 'Estamos cerca'::text, 'Queremos escucharte. Podés visitarnos en nuestras reuniones o escribirnos por nuestros canales.'::text, 0),
  ('giving'::text, 'intro'::text, 'Tu generosidad hace la diferencia'::text, 'Cada ofrenda y diezmo sostiene la obra de la iglesia y ayuda a alcanzar más vidas. Gracias por tu disposición.'::text, 0),
  ('news'::text, 'intro'::text, 'Anuncios y noticias'::text, 'Aquí vas a encontrar las últimas novedades de la iglesia.'::text, 0),
  ('schedule'::text, 'intro'::text, 'Reuniones y eventos'::text, 'Encontrá nuestros horarios habituales y los próximos eventos.'::text, 0),
  ('gallery'::text, 'intro'::text, 'Momentos que compartimos'::text, 'Una selección de fotos y momentos de nuestra comunidad.'::text, 0),
  ('devotionals'::text, 'intro'::text, 'Palabra para tu día'::text, 'Reflexiones bíblicas para acompañar tu caminar con Dios. Los devocionales son preparados por el equipo y publicados tras revisión pastoral.'::text, 0),
  ('privacy'::text, 'intro'::text, 'Cuidado de tus datos'::text, 'Valoramos tu confianza. Esta página describe de forma general cómo se tratan los datos enviados por este sitio.'::text, 0)
) as v(slug, key, title, body, sort_order) on v.slug = p.slug
on conflict (page_id, key) do nothing;
