# @summary Installs Node.js LTS via NodeSource and configures global npm tooling.
class nestify::nodejs {
  $node_major = $nestify::node_major_version

  exec { 'setup-nodesource-repo':
    command => "/usr/bin/curl -fsSL https://deb.nodesource.com/setup_${node_major}.x | /usr/bin/bash -",
    creates => '/etc/apt/sources.list.d/nodesource.list',
    path    => ['/usr/bin', '/bin', '/usr/sbin', '/sbin'],
  }

  package { 'nodejs':
    ensure  => installed,
    require => Exec['setup-nodesource-repo'],
  }
}
