# Periódico El Pluriversal

Periódico digital irreverente. Esta edición abre con la página de aterrizaje: el manifiesto del 03/12/2026, el llamado a poner energía y el enlace a Instagram. Las secciones El Pluriversal, Biblioteca y Wunderkammer están en el encabezado y todavía no circulan.

La línea gráfica usa solo letras, líneas, puntos y figuras en rojo y negro sobre papel. No hay ilustraciones.

El Pluriversal abre con cuatro notas adhesivas: Clasificados, Documentos desclasificados, El evangelio según yo e Informes desde el frente. Biblioteca abre con dos: Biblioteca de autores y Biblioteca general. Cada autor tiene perfil, foto y sus textos, del más reciente al más antiguo. Cada nota dice «ver más» y lleva a sus publicaciones. Las secciones El Pluriversal, Biblioteca y Wunderkammer muestran las publicaciones. La agenda abre con tres banderas colgadas: Eventos, Aliados y Lugares. El pie lleva al mapa del sitio, con las secciones, los autores y los textos. El sitemap está en `/sitemap.xml` y el aviso para buscadores está en `/robots.txt`. El maestro las crea desde cada sección después de entrar en `/maestro`. Cada publicación nueva avisa a quienes ya tienen usuario. Debajo va el debate, con comentarios, respuestas, votos y mensajes.

Un botón flotante, en el celular y en el computador, invita a postular textos. Al aceptar, se abre el correo dirigido a Periodicopluriversal@gmail.com.

Desde el icono de perfil se crea un usuario, y la persona elige su contraseña. Eso activa las notificaciones. Si no la recuerda, pide un reinicio con su usuario. El aviso le dice que espere mientras se procesa su solicitud. El maestro la ve en su cuarto y pulsa «Resetear contraseña». Después, la persona vuelve a «No recuerdo mi contraseña», crea una nueva y entra con ella. El aviso se queda hasta que la persona abre esa publicación. En el perfil se llenan el nombre, la foto, la descripción y la contraseña, y hay un cuadro aparte para lo que no va en el perfil público.

## Correrlo en local

```bash
npm install
npm run dev
```

El servidor de desarrollo queda en [http://127.0.0.1:3947](http://127.0.0.1:3947).

```bash
npm run build
npm start
```

En un servicio que define `PORT`, el arranque usa ese puerto.

## GitHub y Railway

El despliegue automático queda así: cada cambio que se sube a `main` en GitHub lo construye Railway.

1. Crea un repositorio vacío llamado `el-pluriversal` en la cuenta `laboratorioSmartLabsas`, sin README ni licencia.
2. Crea un token clásico de GitHub con alcance `repo` en [github.com/settings/tokens](https://github.com/settings/tokens).
3. En Railway, crea un proyecto vacío y un token en Account → Tokens.
4. Pasa ambos tokens en el chat (no se guardan en el repositorio) para conectar el remoto, subir `main` y enganchar el servicio.

`railway.toml` ya indica a Railway que construya con Nixpacks y arranque con `npm run start`. El pago de Wompi y el Instagram son enlaces públicos.

## Maestro

Debajo del pie de página hay un enlace `maestro`. El acceso directo es `/maestro`: ahí se escribe el usuario y la contraseña, y desde las estadísticas se abren el inicio y las tres secciones como las ve un visitante. Esa revisión no se anota en el conteo. En el mismo cuarto se ven los usuarios inscritos, con su nombre y la fecha, y las solicitudes para crear una contraseña nueva. La contraseña no está en el repositorio.

El historial de visitas es uno solo para todo el sistema. Railway lo lee y lo escribe en la rama `datos` del repositorio, archivo `visitas.json`. Las cuentas, publicaciones, comentarios, votos, favoritos, mensajes y avisos quedan en esa misma rama, archivo `comunidad.json`. Esa rama no publica el periódico: solo guarda esos datos. El celular manda la acción y no se queda con la lista.

Para que Railway pueda escribir ahí, en las variables del servicio crea `VISITAS_GITHUB_TOKEN` con un token clásico de GitHub que tenga permiso de repositorio. Railway debe seguir publicando únicamente la rama `main`.

Si se definen las dos variables `MAESTRO_USER` y `MAESTRO_PASSWORD`, esas credenciales reemplazan las de fábrica. `MAESTRO_SECRET` fija la firma de la sesión.
