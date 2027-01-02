pipeline {
    agent any
    stages {
        stage('Checkout') {
            steps { git branch: 'main', url: 'https://github.com/Vishal-Sagwal/election_portal_frontend.git' }
        }
        stage('Deploy') {
            steps {
                sshagent(['frontend-ec2-ssh']) {
                    sh '''
                        ssh -o StrictHostKeyChecking=no ubuntu@16.4.53.216"
                            cd /opt/election-frontend
                            git pull origin main
                            docker build -t election-frontend .
                            docker stop election-frontend || true
                            docker rm election-frontend || true
                            docker run -d --name election-frontend -p 80:80 election-frontend
                        "
                    '''
                }
            }
        }
    }
}