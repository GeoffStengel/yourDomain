# START read-only Ethereum observation. No arbitrary RPC, keys or account access.
$ErrorActionPreference = 'Stop'
$folder = Join-Path $PSScriptRoot '../../local/v050'
[void](New-Item -ItemType Directory -Force -Path $folder)
$moopContractAddress = '0x75965BE2a4C8bA0E9003A512c1914B71e4101EF0'
function Read-PublicEthereum([string]$endpoint, [string]$method, [object[]]$arguments) {
    if ($method -notin @('eth_chainId','eth_getBlockByNumber','eth_getCode','eth_getStorageAt','eth_call')) { throw 'Unsupported read' }
    $payload = ConvertTo-Json -Depth 5 -Compress -InputObject @{jsonrpc='2.0';id=1;method=$method;params=$arguments}
    $reply = Invoke-RestMethod -Uri $endpoint -Body $payload -Method Post -ContentType 'application/json' -MaximumRedirection 0 -TimeoutSec 18
    if ($reply.id -ne 1 -or $reply.error -or $null -eq $reply.result) { throw "Failed $method" }
    return $reply.result
}
function Read-TokenWord([string]$endpoint,[string]$data,[string]$block) {
    $word = Read-PublicEthereum $endpoint eth_call @(@{to=$moopContractAddress;data=$data;gas='0xc350'},$block)
    if ($word -notmatch '^0x[0-9a-f]{64}$') { throw 'Malformed word' }
    return [System.Numerics.BigInteger]::Parse(('0'+$word.Substring(2)),[System.Globalization.NumberStyles]::HexNumber).ToString()
}
$block = '0x19660b0' # selected using finalized on 14 December 2026
foreach ($endpoint in @('https://ethereum-rpc.publicnode.com','https://eth.drpc.org')) {
    if ((Read-PublicEthereum $endpoint eth_chainId @()) -ne '0x1') { throw 'Wrong chain' }
    $header = Read-PublicEthereum $endpoint eth_getBlockByNumber @($block,$false)
    if ($header.number -notmatch '^0x[0-9a-f]+$' -or $header.hash -notmatch '^0x[0-9a-f]{64}$') { throw 'Bad header' }
    if ($block -ne 'finalized' -and $block -ne $header.number) { throw 'Wrong block' }
    $block = $header.number
    $code = Read-PublicEthereum $endpoint eth_getCode @($moopContractAddress,$block)
    if ($code -notmatch '^0x[0-9a-f]{20404}$') { throw 'Unexpected runtime size' }
    $digest = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Convert]::FromHexString($code.Substring(2)))).ToLowerInvariant()
    if ($digest -ne '0fe21a35732a072fdb1d5666fa2a86568516213b2327f5a7390d5202466c123b') { throw "Review changed runtime $digest" }
    $decimals = Read-TokenWord $endpoint '0x313ce567' $block
    if ($decimals -ne '18') { throw 'Review precision' }
    $observation = [ordered]@{chain=1;block=$block;hash=$header.hash;sha256=$digest;decimals=$decimals}
    $holder = 'c7de0b5e955a58f69e01e45470f5a8dc52eafc43'
    foreach ($sample in @('0','dead',$moopContractAddress.Substring(2),$holder)) {
        $observation[$sample] = Read-TokenWord $endpoint ('0x70a08231'+$sample.PadLeft(64,'0')) $block
    }
    # keccak256(abi.encode(holder, uint256(0))) for the ERC-20 balances mapping.
    $slot = '0xdf48be2f6112258ceadbfe823fb92e5481d5d49a40c4d4f9bd22078da639f68b'
    $raw = Read-PublicEthereum $endpoint eth_getStorageAt @($moopContractAddress,$slot,$block)
    if ($raw -notmatch '^0x[0-9a-f]{64}$' -or [System.Numerics.BigInteger]::Parse(('0'+$raw.Substring(2)),[System.Globalization.NumberStyles]::HexNumber).ToString() -ne $observation[$holder]) { throw 'Storage mismatch' }
    $result = ConvertTo-Json $observation -Compress
    Write-Output "$endpoint $result"
    if ($endpoint -eq 'https://ethereum-rpc.publicnode.com') { $first = $result }
    elseif ($result -cne $first) { throw 'Providers disagree' }
}
[IO.File]::WriteAllText((Join-Path $folder 'moop-runtime.hex'),$code)
[IO.File]::WriteAllText((Join-Path $folder 'moop-observation.json'),$result)
# END read-only Ethereum observation
