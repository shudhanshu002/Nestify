# @summary Configures Nginx as reverse proxy for Express API, Socket.io WebSockets, and Vite SPA.
class nestify::nginx {
  package { 'nginx':
    ensure => installed,
  }

  file { '/etc/nginx/sites-enabled/default':
    ensure  => absent,
    require => Package['nginx'],
    notify  => Service['nginx'],
  }

  file { '/etc/nginx/sites-available/nestify.conf':
    ensure  => file,
    owner   => 'root',
    group   => 'root',
    mode    => '0644',
    content => epp('nestify/nginx_nestify.conf.epp', {
      'domain_name'  => $nestify::domain_name,
      'web_root'     => $nestify::web_root,
      'backend_port' => $nestify::backend_port,
    }),
    require => Package['nginx'],
    notify  => Exec['validate-nginx-config'],
  }

  file { '/etc/nginx/sites-enabled/nestify.conf':
    ensure  => link,
    target  => '/etc/nginx/sites-available/nestify.conf',
    require => File['/etc/nginx/sites-available/nestify.conf'],
    notify  => Exec['validate-nginx-config'],
  }

  exec { 'validate-nginx-config':
    command     => '/usr/sbin/nginx -t',
    refreshonly => true,
    notify      => Service['nginx'],
  }

  service { 'nginx':
    ensure  => running,
    enable  => true,
    require => File['/etc/nginx/sites-enabled/nestify.conf'],
  }
}
