output "vpc_id" {
  description = "Provisioned VPC ID"
  value       = module.network.vpc_id
}

output "app_instance_id" {
  description = "EC2 instance ID hosting Nestify"
  value       = module.compute.instance_id
}

output "app_public_ip" {
  description = "Elastic IP assigned to Nestify server"
  value       = module.compute.public_ip
}

output "backup_s3_bucket" {
  description = "Encrypted S3 bucket for automated backups"
  value       = module.storage.bucket_id
}

output "app_url" {
  description = "Public entry URL"
  value       = var.domain_name != "_" ? "http://${var.domain_name}" : "http://${module.compute.public_ip}"
}

output "ssh_command" {
  description = "Quick SSH command (if ssh_key_name was provided)"
  value       = "ssh ubuntu@${module.compute.public_ip}"
}
