package docs

import "embed"

//go:embed openapi.yaml swagger-ui.html
var files embed.FS

func OpenAPI() ([]byte, error) {
	return files.ReadFile("openapi.yaml")
}

func SwaggerUI() ([]byte, error) {
	return files.ReadFile("swagger-ui.html")
}
