pipeline {
  agent any
  stages {
    stage('Build') {
      steps {
        nodejs(cacheLocationStrategy: workspace(), nodeJSInstallationName: 'Nodejs20') {
        sh '''ls
pwd
rm -rf build/
rm -rf clientbuild.tar.gz
npm install --force
npm run build
ls -la

tar cvf clientbuild.tar.gz dist
ls'''
      }
    }
 }
  
    
    
        stage('Upload Build') {
          steps {
            sshPublisher(publishers: [sshPublisherDesc(configName: 'wbst-cily', transfers: [sshTransfer(cleanRemote: false, excludes: '', execCommand: '''sudo rm -rf /home/ubuntu/client-winpeer/dist
sudo tar -xf /home/ubuntu/clientbuild.tar.gz -C /home/ubuntu/client-winpeer
rm -rf /home/ubuntu/clientbuild.tar.gz''', execTimeout: 120000, flatten: false, makeEmptyDirs: false, noDefaultExcludes: false, patternSeparator: '[, ]+', remoteDirectory: '/', remoteDirectorySDF: false, removePrefix: '', sourceFiles: 'clientbuild.tar.gz')], usePromotionTimestamp: false, useWorkspaceInPromotion: false, verbose: true)])
          }
        }

  }

  
    post { 
    always {
        dir("${env.WORKSPACE}@tmp") {
            deleteDir()
        }
    }
    }
}
