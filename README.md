# Analítica visual del boom de los pisos turísticos en Málaga

**Autor:** Francisco Javier Luque Borrego  
**Titulación:** Máster Universitario en Ingeniería Informática (UOC)  
**Asignatura:** Visualización de Datos — Práctica Final (Parte II)  
**Licencia:** MIT (Código abierto)

## Acceso a la visualización
- **Web interactiva (GitHub Pages):** https://fjjluqueb.github.io/malaga-turistificacion-vft/
- **Repositorio de código:** https://github.com/fjjluqueb/malaga-turistificacion-vft/

## Descripción del proyecto
Aplicación web de visualización de datos (*Scrollytelling* + Laboratorio Geoespacial Interactivo) que analiza las **6.086 viviendas completas activas de corta estancia** en Málaga (*Inside Airbnb*) cruzadas con los indicadores socioeconómicos oficiales del *Atlas de Distribución de Renta de los Hogares* del **INE** (Renta neta media, Riesgo de pobreza severa y Estructura de ingresos por salarios, pensiones y capital).

## Cómo ejecutar en un servidor web local
1. Descomprime la carpeta del proyecto.
2. Abre una terminal en la carpeta raíz (donde está `index.html`) y lanza cualquier servidor HTTP estático:
   - Con **Python 3**:
     ```bash
     python -m http.server 8000
     ```
     Y abre `http://localhost:8000` en el navegador.
   - O con **VS Code**: haz clic derecho sobre `index.html` y selecciona **"Open with Live Server"**.
   - *(Nota: gracias al empaquetado en `data/data_bundle.js`, también puede abrirse haciendo doble clic directo en `index.html` sin errores CORS).*

## Tecnologías empleadas
- **HTML5 / CSS3** (Diseño editorial responsivo y modo accesible de Alto Contraste + paleta *Okabe-Ito*).
- **Apache ECharts 5** (Transiciones narrativas *Slow Reveal*, diagrama de cuadrantes y composición de rentas).
- **Leaflet 1.9 (Motor Canvas)** (Renderizado fluido de las 6.086 viviendas geolocalizadas sobre capa coroplética de los 11 distritos de Málaga).
