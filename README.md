# 🟡 Pacman Arcade - PWA

Un clásico juego de Pacman construido como Progressive Web App (PWA) con integración a Firebase para leaderboard en tiempo real.

## 🎮 Características

- **Juego completo de Pacman** con controles táctiles y teclado
- **PWA instalable** - Juega sin conexión después de instalarlo
- **Leaderboard en tiempo real** con Firebase Firestore
- **Diseño responsive** optimizado para móviles
- **Controles táctiles** para dispositivos móviles
- **Animaciones suaves** con sistema de interpolación

## 🚀 Demo en Vivo

[Ver Demo](https://tu-app.vercel.app) _(actualiza este enlace después del deploy)_

## 📱 Instalación Local

1. Clona el repositorio:
```bash
git clone https://github.com/tu-usuario/pacman-celular.git
cd pacman-celular
```

2. Inicia un servidor local:
```bash
# Con Python 3
python3 -m http.server 8080

# O con Node.js
npx http-server -p 8080
```

3. Abre en tu navegador:
```
http://localhost:8080
```

## 🔧 Tecnologías

- **HTML5 Canvas** para renderizado del juego
- **Vanilla JavaScript** para la lógica del juego
- **Firebase Firestore** para persistencia de datos
- **Service Worker** para funcionalidad offline
- **CSS moderno** con animaciones y glassmorphism

## 🎯 Controles

- **Teclado**: Flechas ↑ ↓ ← →
- **Táctil**: Botones en pantalla
- **Objetivo**: Come todos los puntos y evita los fantasmas

## 📊 Firebase Setup

El juego usa Firestore para el leaderboard. La configuración ya está incluida en `firebase-config.js`.

Los datos se guardan en la colección `users` con la siguiente estructura:
```javascript
{
  name: string,
  score: number,
  timestamp: Date
}
```

## 🌐 Deploy en Vercel

1. Haz fork de este repositorio
2. Ve a [Vercel](https://vercel.com)
3. Click en "New Project"
4. Importa tu repositorio
5. Click en "Deploy"

¡Listo! Tu juego estará disponible en una URL de Vercel.

## 📝 Licencia

MIT

## 👨‍💻 Autor

Desarrollado con ❤️ por Luis Miguel Guere Balvín
