data "aws_availability_zones" "available" {
  state = "available"
}

module "network" {
  source = "./modules/network"

  project_name       = var.project_name
  environment        = var.environment
  vpc_cidr           = var.vpc_cidr
  availability_zones = slice(data.aws_availability_zones.available.names, 0, 2)
  allowed_ssh_cidrs  = var.allowed_ssh_cidrs
}

module "storage" {
  source = "./modules/storage"

  project_name = var.project_name
  environment  = var.environment
}

module "compute" {
  source = "./modules/compute"

  project_name      = var.project_name
  environment       = var.environment
  instance_type     = var.instance_type
  subnet_id         = module.network.public_subnet_ids[0]
  security_group_id = module.network.app_security_group_id
  ssh_key_name      = var.ssh_key_name
  backup_bucket_arn = module.storage.bucket_arn
  repo_url          = var.repo_url
  repo_branch       = var.repo_branch
  domain_name       = var.domain_name
  backend_port      = var.backend_port
}

# Export Terraform-provisioned facts directly for Puppet Hiera consumption
resource "local_file" "puppet_terraform_facts" {
  filename        = "${path.module}/../puppet/hiera/terraform_facts.yaml"
  file_permission = "0644"
  content = yamlencode({
    "nestify::environment"     = var.environment
    "nestify::public_ip"       = module.compute.public_ip
    "nestify::domain_name"     = var.domain_name
    "nestify::backend_port"    = var.backend_port
    "nestify::backup_bucket"   = module.storage.bucket_id
    "nestify::repo_url"        = var.repo_url
    "nestify::repo_branch"     = var.repo_branch
    "nestify::aws_region"      = var.aws_region
  })
}
