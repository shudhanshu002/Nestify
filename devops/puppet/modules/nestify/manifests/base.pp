# @summary Installs OS baseline packages, service user, directories, and hardened SSH/fail2ban defaults.
class nestify::base {
  $app_dir      = $nestify::app_dir
  $web_root     = $nestify::web_root
  $service_user = $nestify::service_user

  group { $service_user:
    ensure => present,
    system => true,
  }

  user { $service_user:
    ensure     => present,
    gid        => $service_user,
    system     => true,
    shell      => '/bin/bash',
    home       => $app_dir,
    managehome => false,
    require    => Group[$service_user],
  }

  $base_packages = [
    'curl',
    'git',
    'build-essential',
    'ca-certificates',
    'gnupg',
    'ufw',
    'fail2ban',
    'unzip',
  ]

  package { $base_packages:
    ensure => installed,
  }

  file { ['/etc/nestify', '/var/log/nestify', $app_dir, $web_root]:
    ensure  => directory,
    owner   => $service_user,
    group   => $service_user,
    mode    => '0755',
    require => User[$service_user],
  }

  service { 'fail2ban':
    ensure  => running,
    enable  => true,
    require => Package['fail2ban'],
  }
}
