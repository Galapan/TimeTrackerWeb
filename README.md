<div align="center">

<img src="public/conti.svg" alt="Conti" width="140" />

# Conti lleva la cuenta

TimeTracker registra en qué trabaja tu despacho contable en Windows,<br />
reconoce de qué cliente es y te dice cuánto deja cada uno.

</div>

---

Este es el sitio de presentación de TimeTracker. Los clientes y las cifras que muestra son inventados.

## Desarrollo

Necesitas Node 22 o superior y pnpm.

```bash
pnpm install
pnpm dev
```

| Comando       |                         |
| ------------- | ----------------------- |
| `pnpm build`  | Compila para producción |
| `pnpm start`  | Sirve lo compilado      |
| `pnpm lint`   | Revisa con Biome        |
| `pnpm format` | Da formato              |

Para activar el botón de descarga, copia `.env.example` a `.env.local` y pon la dirección del instalador en `NEXT_PUBLIC_DOWNLOAD_URL`.

## Hecho con

Next.js, React, Tailwind CSS, GSAP, Motion y Lenis.

<br />

<div align="center"><sub>Fuera de horario, Conti no mira.</sub></div>
