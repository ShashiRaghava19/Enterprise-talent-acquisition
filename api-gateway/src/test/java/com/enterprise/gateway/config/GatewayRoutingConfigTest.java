package com.enterprise.gateway.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cloud.gateway.route.RouteDefinition;
import org.springframework.cloud.gateway.route.RouteDefinitionLocator;
import org.springframework.test.context.TestPropertySource;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(properties = {
        "eureka.client.enabled=false",
        "eureka.client.register-with-eureka=false",
        "eureka.client.fetch-registry=false"
})
class GatewayRoutingConfigTest {

    @Autowired
    private RouteDefinitionLocator routeDefinitionLocator;

    @Test
    @DisplayName("Verify all 7 microservice routes are explicitly configured with lb:// URIs")
    void testExplicitServiceRoutesWithLoadBalancing() {
        List<RouteDefinition> routes = routeDefinitionLocator.getRouteDefinitions().collectList().block();
        assertNotNull(routes);

        Map<String, String> routeUriMap = routes.stream()
                .collect(Collectors.toMap(RouteDefinition::getId, r -> r.getUri().toString()));

        // Verify explicit route existence
        assertTrue(routeUriMap.containsKey("auth-service"), "Route auth-service must be defined");
        assertTrue(routeUriMap.containsKey("candidate-service"), "Route candidate-service must be defined");
        assertTrue(routeUriMap.containsKey("job-service"), "Route job-service must be defined");
        assertTrue(routeUriMap.containsKey("application-service"), "Route application-service must be defined");
        assertTrue(routeUriMap.containsKey("pipeline-service"), "Route pipeline-service must be defined");
        assertTrue(routeUriMap.containsKey("interview-service"), "Route interview-service must be defined");
        assertTrue(routeUriMap.containsKey("notification-service"), "Route notification-service must be defined");

        // Verify all routes use lb:// (Eureka load balanced routing)
        assertEquals("lb://AUTH-SERVICE", routeUriMap.get("auth-service"));
        assertEquals("lb://CANDIDATE-SERVICE", routeUriMap.get("candidate-service"));
        assertEquals("lb://JOB-SERVICE", routeUriMap.get("job-service"));
        assertEquals("lb://APPLICATION-SERVICE", routeUriMap.get("application-service"));
        assertEquals("lb://PIPELINE-SERVICE", routeUriMap.get("pipeline-service"));
        assertEquals("lb://INTERVIEW-SERVICE", routeUriMap.get("interview-service"));
        assertEquals("lb://NOTIFICATION-SERVICE", routeUriMap.get("notification-service"));
    }
}
