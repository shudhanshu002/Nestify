# @summary Builds the Vite React frontend SPA and publishes static assets to Nginx web root.
class nestify::frontend {
  $app_dir      = $nestify::app_dir
  $web_root     = $nestify::web_root
  $service_user = $nestify::service_user

  file { "${app_dir}/frontend/.env.production":
    ensure  => file,
    owner   => $service_user,
    group   => $service_user,
    mode    => '0644',
    content => "VITE_API_URL=${nestify::frontend_api_url}\nCLIENT_ID_GOOGLE=${nestify::google_client_id}\nVITE_RAZORPAY_KEY_ID=${nestify::razorpay_key_id}\n",
    notify  => Exec['build-nestify-frontend'],
  }

  exec { 'install-frontend-deps':
    command     => '/usr/bin/npm ci',
    cwd         => "${app_dir}/frontend",
    user        => $service_user,
    environment => ["HOME=${app_dir}"],
    subscribe   => Exec['chown-nestify-repo'],
    refreshonly => true,
    notify      => Exec['build-nestify-frontend'],
  }

  exec { 'build-nestify-frontend':
    command     => '/usr/bin/npm run build',
    cwd         => "${app_dir}/frontend",
    user        => $service_user,
    environment => ["HOME=${app_dir}"],
    require     => [
      Exec['install-frontend-deps'],
      File["${app_dir}/frontend/.env.production"],
    ],
    refreshonly => true,
    notify      => Exec['sync-frontend-dist'],
  }

  exec { 'sync-frontend-dist':
    command     => "/bin/sh -c 'rm -rf ${web_root}/dist && cp -r ${app_dir}/frontend/dist ${web_root}/dist && chown -R www-data:www-data ${web_root}/dist'",
    refreshonly => true,
  }
}
