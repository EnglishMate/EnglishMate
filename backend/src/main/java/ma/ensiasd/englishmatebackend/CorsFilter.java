
package ma.ensiasd.englishmatebackend;

import jakarta.ws.rs.container.ContainerRequestContext;
import jakarta.ws.rs.container.ContainerRequestFilter;
import jakarta.ws.rs.container.ContainerResponseContext;
import jakarta.ws.rs.container.ContainerResponseFilter;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.Provider;
import jakarta.ws.rs.container.PreMatching;

import java.io.IOException;
import java.util.Set;

@Provider
@PreMatching
public class CorsFilter implements ContainerRequestFilter, ContainerResponseFilter {

    private static final Set<String> ALLOWED_ORIGINS = Set.of(
            "http://localhost:5173",
            "https://english-mate-topaz.vercel.app"
    );

    @Override
    public void filter(ContainerRequestContext requestContext) throws IOException {

        String origin = requestContext.getHeaderString("Origin");

        if ("OPTIONS".equalsIgnoreCase(requestContext.getMethod())
                && origin != null
                && ALLOWED_ORIGINS.contains(origin)) {

            requestContext.abortWith(Response.ok().build());
        }
    }

    @Override
    public void filter(
            ContainerRequestContext requestContext,
            ContainerResponseContext responseContext
    ) throws IOException {

        String origin = requestContext.getHeaderString("Origin");

        if (origin != null && ALLOWED_ORIGINS.contains(origin)) {

            responseContext.getHeaders().putSingle(
                    "Access-Control-Allow-Origin",
                    origin
            );

            responseContext.getHeaders().putSingle(
                    "Access-Control-Allow-Methods",
                    "GET, POST, PUT, DELETE, OPTIONS"
            );

            responseContext.getHeaders().putSingle(
                    "Access-Control-Allow-Headers",
                    "Content-Type, Authorization"
            );

            responseContext.getHeaders().putSingle(
                    "Vary",
                    "Origin"
            );
        }
    }
}
