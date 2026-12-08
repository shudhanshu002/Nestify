# @summary Enforces host-level UFW firewall allowing only SSH, HTTP, and HTTPS traffic.
class nestify::firewall {
  exec { 'ufw-allow-ssh':
    command => '/usr/sbin/ufw allow 22/tcp',
    unless  => '/usr/sbin/ufw status | /bin/grep -q "22/tcp.*ALLOW"',
  }

  exec { 'ufw-allow-http':
    command => '/usr/sbin/ufw allow 80/tcp',
    unless  => '/usr/sbin/ufw status | /bin/grep -q "80/tcp.*ALLOW"',
  }

  exec { 'ufw-allow-https':
    command => '/usr/sbin/ufw allow 443/tcp',
    unless  => '/usr/sbin/ufw status | /bin/grep -q "443/tcp.*ALLOW"',
  }

  exec { 'ufw-deny-direct-backend':
    command => "/usr/sbin/ufw deny ${nestify::backend_port}/tcp",
    unless  => "/usr/sbin/ufw status | /bin/grep -q \"${nestify::backend_port}/tcp.*DENY\"",
  }

  exec { 'ufw-enable':
    command => '/usr/sbin/ufw --force enable',
    unless  => '/usr/sbin/ufw status | /bin/grep -q "Status: active"',
    require => [
      Exec['ufw-allow-ssh'],
      Exec['ufw-allow-http'],
      Exec['ufw-allow-https'],
      Exec['ufw-deny-direct-backend'],
    ],
  }
}
