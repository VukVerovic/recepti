#!/usr/bin/env node
import { App, Stack, Duration, CfnOutput } from "aws-cdk-lib";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import * as lambda from "aws-cdk-lib/aws-lambda";
import { HttpApi, CorsHttpMethod } from "@aws-cdk/aws-apigatewayv2-alpha";
import { HttpLambdaIntegration } from "@aws-cdk/aws-apigatewayv2-integrations-alpha";
import path from "path";
import { fileURLToPath } from "url";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import { RemovalPolicy } from "aws-cdk-lib";
import * as iam from "aws-cdk-lib/aws-iam";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class ExpressApiStack extends Stack {
  constructor(scope, id, props) {
    super(scope, id, props);

    const PostTable = new dynamodb.Table(this, "PostTable", {
      tableName: "Post",
      partitionKey: { name: "id", type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: RemovalPolicy.DESTROY,
    });

    const CommentTable = new dynamodb.Table(this, "CommentTable", {
      tableName: "Comment",
      partitionKey: { name: "id", type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: RemovalPolicy.DESTROY,
    });

    const reditFunction = new NodejsFunction(this, "ReditFunction", {
      entry: path.resolve(__dirname, "../src/lambda.mjs"),
      handler: "lambdaHandler",
      runtime: lambda.Runtime.NODEJS_20_X,
      memorySize: 512,
      timeout: Duration.seconds(10),
      bundling: {
        sourcesContent: false,
        externalModules: ["aws-sdk"],
      },
    });

    reditFunction.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ["sns:*"],
        resources: ["*"], // sve SNS resurse
      })
    );

    const api = new HttpApi(this, "HttpApi", {
      corsPreflight: {
        allowOrigins: ["*"],
        allowHeaders: ["*"],
        allowMethods: [
          CorsHttpMethod.GET,
          CorsHttpMethod.POST,
          CorsHttpMethod.PUT,
          CorsHttpMethod.PATCH,
          CorsHttpMethod.DELETE,
          CorsHttpMethod.OPTIONS,
        ],
      },
    });

    PostTable.grantReadWriteData(reditFunction);
    CommentTable.grantReadWriteData(reditFunction);

    api.addRoutes({
      path: "/{proxy+}",
      integration: new HttpLambdaIntegration("Integration", reditFunction),
    });

    new CfnOutput(this, "ApiUrl", { value: api.apiEndpoint });
  }
}

const app = new App();
new ExpressApiStack(app, "ReditStack", {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION ?? "eu-north-1",
  },
});
