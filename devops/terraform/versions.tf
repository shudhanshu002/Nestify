terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.40"
    }
    local = {
      source  = "hashicorp/local"
      version = "~> 2.5"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }

  # Optional Remote State Backend (uncomment after creating S3 bucket + DynamoDB lock table)
  # backend "s3" {
  #   bucket         = "nestify-terraform-state"
  #   key            = "prod/terraform.tfstate"
  #   region         = "ap-south-1"
  #   dynamodb_table = "nestify-terraform-locks"
  #   encrypt        = true
  # }
}
