---
title: "Open Platform"
source: "https://open.lazada.com/apps/doc/api?path=%2Fauth%2Ftoken%2Fcreate"
author:
published:
created: 2026-12-10
description: "Alibaba"
tags:
  - "clippings"
---
AI Assistant ![](https://ae-pic-a1.aliexpress-media.com/kf/S00d31076895a492997d996fd48b505505.gif) ![](https://ae-pic-a1.aliexpress-media.com/kf/S1df43fd5905043cdaafec6c8bdeb090c5.gif) ![](https://ae-pic-a1.aliexpress-media.com/kf/S7813d62b8ecf4c1991c806f44352a7daV.png)

Latest update2026-12-10 20:47:59500

GenerateAccessToken

GET/POST

/auth/token/create

No Authorization Required

generate access\_token for call api

## Service Endpoints

<table><colgroup><col> <col></colgroup><thead><tr><th rowspan="1"><p>Region</p></th><th rowspan="1"><p>Endpoint</p></th></tr></thead><tbody><tr><td><p>All</p></td><td><p>https://auth.lazada.com/rest</p></td></tr></tbody></table>

## Common Parameters

<table><colgroup><col> <col> <col> <col></colgroup><thead><tr><th rowspan="1"><p>Name</p></th><th rowspan="1"><p>Type</p></th><th rowspan="1"><p>Required or not</p></th><th rowspan="1"><p>Description</p></th></tr></thead><tbody><tr><td><p>app_key</p></td><td><p>String</p></td><td><p>Yes</p></td><td><p>Unique app ID issued by LAZADA Open Platform console when you apply for an app category</p></td></tr><tr><td><p>timestamp</p></td><td><p>String</p></td><td><p>Yes</p></td><td><p>The time stamp of the request e.g. 1517820392000 (which translates to 5 February 2018 08:46:32) with less than 7200s difference from UTC time</p></td></tr><tr><td><p>access_token</p></td><td><p>String</p></td><td><p>No</p></td><td><p>API interface call credentials</p></td></tr><tr><td><p>sign_method</p></td><td><p>String</p></td><td><p>Yes</p></td><td><p>The HMAC hash algorithm you are using to calculate your signature</p></td></tr><tr><td><p>sign</p></td><td><p>String</p></td><td><p>Yes</p></td><td><p>Part of the authentication process that is used for identifying and verifying who is sending a request (click <a href="https://open.lazada.com/apps/doc/doc?nodeId=10450&#38;docId=108068">here</a> for details)</p></td></tr></tbody></table>

## Parameters

<table><colgroup><col> <col> <col> <col></colgroup><thead><tr><th rowspan="1"><p>Name</p></th><th rowspan="1"><p>Type</p></th><th rowspan="1"><p>Required or not</p></th><th rowspan="1"><p>Description</p></th></tr></thead><tbody><tr><td><p>code</p></td><td><p>String</p></td><td><p>Yes</p></td><td><p>oauth code, get from app callback URL</p></td></tr><tr><td><p>uuid</p></td><td><p>String</p></td><td><p>No</p></td><td><p>This field is currently invalid, do not use this field please</p></td></tr></tbody></table>

## Response Parameters

<table><colgroup><col> <col> <col></colgroup><thead><tr><th rowspan="1"><p>Name</p></th><th rowspan="1"><p>Type</p></th><th rowspan="1"><p>Description</p></th></tr></thead><tbody><tr><td><p>expires_in</p></td><td><p>Number</p></td><td><p>The expiring time of the access token, in seconds</p></td></tr><tr><td><p>account_id</p></td><td><p>String</p></td><td><p>Account ID，Allow null. if(account_platform=seller_center) account_id=null</p></td></tr><tr><td><p>country</p></td><td><p>String</p></td><td><p>The country ID (sg:Singapore, my:Malaysia, ph:Philippines, th:Thailand, id:Indonesia, vn:Vietnam)</p></td></tr><tr><td><p>country_user_info</p></td><td><p>Object&#91;&#93;</p></td><td><p>Country user details</p></td></tr><tr><td><p>account_platform</p></td><td><p>String</p></td><td><p>Account platform</p></td></tr><tr><td><p>access_token</p></td><td><p>String</p></td><td><p>Access token</p></td></tr><tr><td><p>account</p></td><td><p>String</p></td><td><p>User account(login user)</p></td></tr><tr><td><p>refresh_expires_in</p></td><td><p>String</p></td><td><p>The expiring time of th refresh token</p></td></tr><tr><td><p>refresh_token</p></td><td><p>String</p></td><td><p>Refresh token, used to refresh the token when “refresh_expires_in”&#62;0.</p></td></tr></tbody></table>

## Error Code

<table><colgroup><col> <col> <col></colgroup><thead><tr><th rowspan="1"><p>Error Code</p></th><th rowspan="1"><p>Error Message</p></th><th rowspan="1"><p>Solution</p></th></tr></thead><tbody><tr><td><p>MissingParameter</p></td><td><p>the input parameter “sign” that is mandatory for processing this request is not supplied</p></td><td><p>1</p></td></tr><tr><td><p>IncompleteSignature</p></td><td><p>The request signature does not conform to lazop standards</p></td><td><p>1</p></td></tr><tr><td><p>InvalidCode</p></td><td><p>Invalid authorization code</p></td><td><p>Possible causes, incorrect authorisation url; authorisation code more than half an hour old</p></td></tr><tr><td><p>InvalidCode</p></td><td><p>Invalid authorization code</p></td><td><p>1、please check if your Code is from the callback URL;2、Please check if your Code has already been used, each Code can only be used once;3、Code is valid for 30 minutes, it will expire after 30 minutes;4、Please check whether you are using the endpoints required by the API documentation;5、Please check whether the client id and the appkey of the request are the same when authorizing.</p></td></tr></tbody></table>

GET/POST

/auth/token/create

- JAVA
- PHP
- .NET
- RUBY
- PYTHON
- CURL

```java
LazopClient client = new LazopClient(url, appkey, appSecret);
LazopRequest request = new LazopRequest();
request.setApiName("/auth/token/create");
request.addApiParameter("code", "0_100132_2DL4DV3jcU1UOT7WGI1A4rY91");
request.addApiParameter("uuid", "This field is currently invalid,  do not use this field please");
LazopResponse response = client.execute(request);
System.out.println(response.getBody());
Thread.sleep(10);
```

---

```json
{
  "access_token": "50000601c30atpedfgu3LVvik87Ixlsvle3mSoB7701ceb156fPunYZ43GBg",
  "country": "sg",
  "refresh_token": "500016000300bwa2WteaQyfwBMnPxurcA0mXGhQdTt18356663CfcDTYpWoi",
  "account_id": "7063844",
  "code": "0",
  "account_platform": "seller_center",
  "refresh_expires_in": "60",
  "country_user_info": [
    {
      "country": "SG",
      "user_id": "1001",
      "seller_id": "1001",
      "short_code": "SG1001"
    }
  ],
  "expires_in": "10",
  "request_id": "0ba2887315178178017221014",
  "account": "xxx@126.com"
}
```

Please rate this article