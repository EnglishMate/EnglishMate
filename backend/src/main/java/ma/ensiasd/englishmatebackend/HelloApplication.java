
package ma.ensiasd.englishmatebackend;

import java.util.Set;

import jakarta.ws.rs.ApplicationPath;
import jakarta.ws.rs.core.Application;

import ma.ensiasd.englishmatebackend.resource.AuthResource;
import ma.ensiasd.englishmatebackend.resource.GeminiResource;
import ma.ensiasd.englishmatebackend.resource.PlacementResource;
import ma.ensiasd.englishmatebackend.resource.SubscriptionResource;
import ma.ensiasd.englishmatebackend.voice.GroqResource;
import ma.ensiasd.englishmatebackend.resource.ProgressResource;
@ApplicationPath("/api")
public class HelloApplication extends Application {

    @Override
    public Set<Class<?>> getClasses() {
        return Set.of(
                HelloResource.class,
                ChatResource.class,
                CorsFilter.class,
                AuthResource.class,
                GeminiResource.class,
                PlacementResource.class,
                SubscriptionResource.class,
                GroqResource.class,
                ProgressResource.class
        );
    }
}
