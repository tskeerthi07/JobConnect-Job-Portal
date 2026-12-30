
package com.jobconnect;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = "com.jobconnect")
public class JobconnectApplication {

    public static void main(String[] args) {
        SpringApplication.run(JobconnectApplication.class, args);
    }
}
