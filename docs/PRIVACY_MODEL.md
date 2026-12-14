# Privacy model

The prototype writes fictional cart, wallet and domain records into local storage. Same-origin code can read that state, so use a dedicated local or gateway origin. Help's reset control clears demo records and keeps the separately stored theme preference. The release serves local assets and has no tracking or polling.

Production ownership, receiving addresses, transaction history and saved records are public. Clearing a record changes current resolution and leaves historical chain data accessible. Avoid personal information, credentials and other sensitive data. RPC and gateway operators may observe queries and network metadata. Offer independent endpoints and explain these trust boundaries to users.
