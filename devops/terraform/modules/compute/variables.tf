variable "project_name" {
  type = string
}

variable "environment" {
  type = string
}

variable "instance_type" {
  type = string
}

variable "subnet_id" {
  type = string
}

variable "security_group_id" {
  type = string
}

variable "ssh_key_name" {
  type = string
}

variable "backup_bucket_arn" {
  type = string
}

variable "repo_url" {
  type = string
}

variable "repo_branch" {
  type = string
}

variable "domain_name" {
  type = string
}

variable "backend_port" {
  type = number
}
