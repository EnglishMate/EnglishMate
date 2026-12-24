package ma.ensiasd.englishmatebackend.resource;

import ma.ensiasd.englishmatebackend.dto.AccountRequest;
import ma.ensiasd.englishmatebackend.dto.AccountResponse;
import ma.ensiasd.englishmatebackend.service.AccountService;
import ma.ensiasd.englishmatebackend.service.JwtService;

import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import io.jsonwebtoken.JwtException;

@Path("/account")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class AccountResource {

    @Inject
    private AccountService accountService;

    @Inject
    private JwtService jwtService;

    @Context
    private HttpHeaders headers;

    private Long getAuthenticatedUserId() {

        String authorization =
                headers.getHeaderString(HttpHeaders.AUTHORIZATION);

        if (authorization == null
                || !authorization.startsWith("Bearer ")) {
            throw new NotAuthorizedException("Missing authentication token.");
        }

        String token = authorization.substring(7);

        try {
            return jwtService.validateTokenAndGetUserId(token);
        } catch (JwtException | IllegalArgumentException e) {
            throw new NotAuthorizedException("Invalid or expired token.");
        }
    }

    @GET
    public Response getAccount() {

        try {
            Long userId = getAuthenticatedUserId();

            return Response.ok(
                    accountService.getAccount(userId)
            ).build();

        } catch (NotAuthorizedException e) {
            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(new AuthResource.ErrorResponse(e.getMessage()))
                    .build();
        } catch (IllegalArgumentException e) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity(new AuthResource.ErrorResponse(e.getMessage()))
                    .build();
        }
    }

    @PUT
    public Response updateAccount(AccountRequest request) {

        try {
            Long userId = getAuthenticatedUserId();

            AccountResponse response =
                    accountService.updateAccount(userId, request);

            return Response.ok(response).build();

        } catch (NotAuthorizedException e) {
            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(new AuthResource.ErrorResponse(e.getMessage()))
                    .build();
        } catch (IllegalArgumentException e) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(new AuthResource.ErrorResponse(e.getMessage()))
                    .build();
        }
    }
}