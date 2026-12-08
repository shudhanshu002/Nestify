# @summary Deploys the Nestify Express + Socket.io backend service managed by systemd.
class nestify::backend {
  $app_dir      = $nestify::app_dir
  $service_user = $nestify::service_user
  $repo_url     = $nestify::repo_url
  $repo_branch  = $nestify::repo_branch

  exec { 'clone-or-sync-nestify-repo':
    command => "/bin/sh -c 'if [ -d ${app_dir}/.git ]; then git -c safe.directory=${app_dir} -C ${app_dir} fetch origin && git -c safe.directory=${app_dir} -C ${app_dir} checkout ${repo_branch} && git -c safe.directory=${app_dir} -C ${app_dir} pull origin ${repo_branch}; else git clone --branch ${repo_branch} ${repo_url} ${app_dir}; fi'",
    path    => ['/usr/bin', '/bin'],
  }

  exec { 'chown-nestify-repo':
    command     => "/bin/chown -R ${service_user}:${service_user} ${app_dir}",
    refreshonly => true,
    subscribe   => Exec['clone-or-sync-nestify-repo'],
  }

  exec { 'install-backend-deps':
    command     => '/usr/bin/npm ci --omit=dev',
    cwd         => "${app_dir}/backend",
    user        => $service_user,
    environment => ["HOME=${app_dir}"],
    subscribe   => Exec['chown-nestify-repo'],
    refreshonly => true,
  }

  file { "${app_dir}/backend/.env":
    ensure  => file,
    owner   => $service_user,
    group   => $service_user,
    mode    => '0600',
    content => epp('nestify/backend.env.epp', {
      'environment'          => $nestify::environment,
      'backend_port'         => $nestify::backend_port,
      'domain_name'          => $nestify::domain_name,
      'mongodb_uri'          => $nestify::mongodb_uri,
      'jwt_secret'           => $nestify::jwt_secret,
      'email_user'           => $nestify::email_user,
      'email_pass'           => $nestify::email_pass,
      'email_from'           => $nestify::email_from,
      'smtp_host'            => $nestify::smtp_host,
      'smtp_port'            => $nestify::smtp_port,
      'google_client_id'     => $nestify::google_client_id,
      'razorpay_key_id'      => $nestify::razorpay_key_id,
      'razorpay_key_secret'  => $nestify::razorpay_key_secret,
      'ultramsg_instance_id' => $nestify::ultramsg_instance_id,
      'ultramsg_token'       => $nestify::ultramsg_token,
      'cloudinary_name'      => $nestify::cloudinary_name,
      'cloudinary_api_key'   => $nestify::cloudinary_api_key,
      'cloudinary_api_secret'=> $nestify::cloudinary_api_secret,
    }),
    require => Exec['clone-or-sync-nestify-repo'],
    notify  => Service['nestify-backend'],
  }

  file { '/etc/systemd/system/nestify-backend.service':
    ensure  => file,
    owner   => 'root',
    group   => 'root',
    mode    => '0644',
    content => epp('nestify/nestify-backend.service.epp', {
      'app_dir'      => $app_dir,
      'service_user' => $service_user,
      'environment'  => $nestify::environment,
    }),
    notify  => Exec['nestify-systemd-reload'],
  }

  exec { 'nestify-systemd-reload':
    command     => '/bin/systemctl daemon-reload',
    refreshonly => true,
  }

  service { 'nestify-backend':
    ensure  => running,
    enable  => true,
    require => [
      Exec['install-backend-deps'],
      Exec['nestify-systemd-reload'],
      File["${app_dir}/backend/.env"],
      File['/etc/systemd/system/nestify-backend.service'],
    ],
  }
}
