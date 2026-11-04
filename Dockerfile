# Plain static files, no build step: the image is nginx plus a few KB of HTML/CSS/JS.
FROM nginx:1.30.6-alpine
# The nginx image lags behind Alpine's security fixes (brotli, curl, expat were
# fixed upstream but not yet in the tag), so take them at build time
RUN apk upgrade --no-cache
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY site/ /usr/share/nginx/html/
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s \
  CMD wget -q --spider http://127.0.0.1/ || exit 1
