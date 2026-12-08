# @summary Orchestrates the end-to-end Nestify stack in deterministic order.
class nestify (
  String  $environment         = 'production',
  String  $app_dir             = '/opt/nestify',
  String  $web_root            = '/var/www/nestify',
  String  $service_user        = 'nestify',
  Integer $node_major_version  = 20,
  Integer $backend_port        = 5000,
  String  $domain_name         = '_',
  String  $repo_url            = 'https://github.com/shudhanshu002/Nestify.git',
  String  $repo_branch         = 'main',
  String  $frontend_api_url    = '/api/v1',
  String  $google_client_id    = '',
  String  $razorpay_key_id     = '',
  String  $razorpay_key_secret = '',
  String  $mongodb_uri         = 'mongodb://127.0.0.1:27017/nestify',
  String  $jwt_secret          = 'CHANGE_ME_IN_PRODUCTION',
  String  $email_user          = '',
  String  $email_pass          = '',
  String  $email_from          = '',
  String  $smtp_host           = 'smtp.gmail.com',
  Integer $smtp_port           = 465,
  String  $ultramsg_instance_id = '',
  String  $ultramsg_token      = '',
  String  $cloudinary_name     = '',
  String  $cloudinary_api_key  = '',
  String  $cloudinary_api_secret = '',
) {
  contain nestify::base
  contain nestify::nodejs
  contain nestify::backend
  contain nestify::frontend
  contain nestify::nginx
  contain nestify::firewall

  Class['nestify::base']
  -> Class['nestify::nodejs']
  -> Class['nestify::backend']
  -> Class['nestify::frontend']
  -> Class['nestify::nginx']
  -> Class['nestify::firewall']
}
