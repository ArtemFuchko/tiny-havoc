FROM node:22-alpine AS panel
WORKDIR /web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web ./
RUN npm run build

FROM golang:1.24-alpine AS build
WORKDIR /src
COPY go.mod *.go ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /stats . && mkdir /data

FROM scratch
COPY --from=build /stats /stats
COPY --from=build --chown=65534:65534 /data /data
COPY --from=panel /web/dist /panel
ENV STATS_ADDR=0.0.0.0:8090 STATS_DATA=/data STATS_PANEL=/panel
VOLUME /data
USER 65534
EXPOSE 8090
ENTRYPOINT ["/stats"]
