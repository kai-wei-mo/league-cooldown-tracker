.PHONY: run
run: web/node_modules
	npm run dev --prefix web

web/node_modules: web/package.json web/package-lock.json
	npm ci --prefix web
	@touch web/node_modules

IMAGE ?= harbor.home.chaewon.io/kaiweimo/league-cooldown-tracker:dev
PORT ?= 8080
APP_VERSION ?= $(shell node -p "require('./web/package.json').version")

.PHONY: docker docker-run
docker:
	docker build --build-arg APP_VERSION=$(APP_VERSION) -t $(IMAGE) .

docker-run: docker
	docker run --rm -p 127.0.0.1:$(PORT):80 $(IMAGE)
