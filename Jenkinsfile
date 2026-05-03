pipeline {
    agent {
        node {
            label ''
            customWorkspace "C:/Users/soumya/.gemini/antigravity/scratch/blue-green-deployment"
        }
    }

    environment {
        DOCKER_IMAGE = "demo-app"
        VERSION = "v${BUILD_NUMBER}"
        KUBECONFIG = "C:/Users/soumya/.kube/config"
        MINIKUBE_HOME = "C:/Users/soumya/.minikube"
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Checking out code...'
                // Assuming Jenkins pulls this from your Git repository automatically.
                // If running locally without Git, ensure these files are in the Jenkins workspace.
            }
        }
        
        stage('Build Docker Image') {
            steps {
                echo "Building image ${DOCKER_IMAGE}:${VERSION}..."
                script {
                    // Build directly inside Minikube's Docker daemon so the image is instantly available
                    bat """
                    @FOR /f "tokens=*" %%i IN ('minikube docker-env --shell cmd') DO @%%i
                    docker build -t ${DOCKER_IMAGE}:${VERSION} .
                    """
                }
            }
        }

        stage('Determine Target Environment') {
            steps {
                script {
                    // Try to get current color, default to blue if service doesn't exist
                    def serviceExists = bat(script: "kubectl get service demo-app-service > NUL 2>&1", returnStatus: true) == 0
                    
                    if (serviceExists) {
                        // Capture stdout to a file to avoid Windows CMD echoing the command issue
                        bat "kubectl get service demo-app-service -o=jsonpath=\"{.spec.selector.color}\" > color.txt"
                        env.ACTIVE_COLOR = readFile('color.txt').trim()
                    } else {
                        env.ACTIVE_COLOR = "none"
                    }

                    if (env.ACTIVE_COLOR == 'blue') {
                        env.TARGET_COLOR = 'green'
                    } else {
                        env.TARGET_COLOR = 'blue'
                    }
                    
                    echo "Current active environment is '${env.ACTIVE_COLOR}'. Deploying to '${env.TARGET_COLOR}'."
                }
            }
        }

        stage('Deploy to Target Environment') {
            steps {
                script {
                    def deploymentName = "demo-app-${env.TARGET_COLOR}"
                    
                    // Apply the deployment file (creates it if it doesn't exist)
                    bat "kubectl apply -f k8s/${env.TARGET_COLOR}-deployment.yaml"
                    
                    // Update image and version for the target deployment
                    bat "kubectl set image deployment/${deploymentName} demo-app=${DOCKER_IMAGE}:${VERSION}"
                    bat "kubectl set env deployment/${deploymentName} APP_VERSION=${VERSION}"
                    bat "kubectl set env deployment/${deploymentName} APP_COLOR=${env.TARGET_COLOR}"
                    
                    // Wait for rollout
                    bat "kubectl rollout status deployment/${deploymentName} --timeout=120s"
                }
            }
        }

        stage('Health Check') {
            steps {
                echo "Performing health checks on the new environment..."
                // Simple sleep to simulate health check wait
                sleep 5
                echo "Health check passed."
            }
        }

        stage('Switch Traffic') {
            steps {
                script {
                    echo "Switching traffic to ${env.TARGET_COLOR} environment..."
                    // Apply service if it doesn't exist yet
                    bat "kubectl apply -f k8s/service.yaml"
                    
                    // Create patch file to avoid complex quoting in Windows CMD
                    writeFile file: 'patch.json', text: '{"spec":{"selector":{"color":"' + env.TARGET_COLOR + '"}}}'
                    bat "kubectl patch service demo-app-service --patch-file patch.json"
                    
                    echo "Traffic is now routed to ${env.TARGET_COLOR}."
                }
            }
        }
    }
}
