    const KUCOIN = 'KUCOIN';
    //---------------------------------------------------
    let kucoin = {};
    kucoin.zec_usdt = document.getElementById("kucoin-zec-usdt");
    kucoin.zec_btc = document.getElementById("kucoin-zec-btc");
    kucoin.xmr_usdt = document.getElementById("kucoin-xmr-usdt");
    kucoin.xmr_btc = document.getElementById("kucoin-xmr-btc");
    kucoin.btc_usdt = document.getElementById("kucoin-btc-usdt");
    kucoin.btc_eur = document.getElementById("kucoin-btc-eur");
    kucoin.eth_usdt = document.getElementById("kucoin-eth-usdt");
    kucoin.eth_eur = document.getElementById("kucoin-eth-eur");

    kucoin.refresh = document.getElementById("refresh-kucoin");
    kucoin.refresh.addEventListener("click", () => {
        initKucoinWebsocket();
    });

    function initKucoinWebsocket() {
        kucoin.url = "wss://ws-api-spot.kucoin.com?token=2neAiuYvAU61ZDXANAGAsiL4-iAExhsBXZxftpOeh_55i3Ysy2q2LEsEWU64mdzUOPusi34M_wGoSf7iNyEWJ-jj2NLisnzPB0VjTga0I0L6893uGIbtDdiYB9J6i9GjsxUuhPw3Blq6rhZlGykT3Vp1phUafnulOOpts-MEmEFueuUqFeONujGojc1X2KukJBvJHl5Vs9Y=.VMgrrjKXY2cc7_qcxaAglA==";   
        kucoin.wsClient = new WebSocket(kucoin.url);
        kucoin.topics = [
            "ZEC-USDT", "ZEC-BTC", 
            "XMR-USDT", "XMR-BTC", 
            "BTC-USDT", "BTC-EUR", 
            "ETH-USDT", "ETH-EUR"
        ];
        kucoin.connection = "";
        kucoin.wsClient.addEventListener("open", () => {
            console.log(`${KUCOIN} client ws opened connected`);
            kucoin.refresh.style.display = 'none';
            /*
                {
                "id": 1545910660739,
                "type": "subscribe",
                "topic": "/market/ticker:BTC-USDT",
                "response": true
                }
            */               
            for(let i = 0; i < kucoin.topics.length; ++i) {
                kucoin.wsClient.send(`{
                    "id": ${new Date().getDate()},
                    "type": "subscribe",
                    "topic": "/market/ticker:${kucoin.topics[i]}",
                    "response": true
                }`);
            }                         
        });

        kucoin.wsClient.addEventListener("close", () => {
            console.log(`${KUCOIN} client is closed`);
            kucoin.refresh.style.display = '';
        });
        kucoin.wsClient.addEventListener("message", (e) => {
            //console.log(`${KUCOIN} client received: ${e.data}`);
            /*
            {
                {
                "type": "message",
                "topic": "/market/ticker:BTC-USDT",
                "subject": "trade.ticker",
                "data": {
                    "sequence": "1545896668986", // Sequence number
                    "price": "0.08", // Last traded price
                    "size": "0.011", //  Last traded amount
                    "bestAsk": "0.08", // Best ask price
                    "bestAskSize": "0.18", // Best ask size
                    "bestBid": "0.049", // Best bid price
                    "bestBidSize": "0.036", // Best bid size
                    "Time": 1704873323416 //The matching time of the latest transaction
                }
            } 
            */
            if (e.data != null) {
                try {
                    let kucoinData = JSON.parse(e.data);

                    if (kucoinData.subject == null || kucoinData.subject !== 'trade.ticker') {
                        if (kucoinData.type == 'welcome') {
                            kucoin.connection = kucoinData.id;
                            console.log(`${KUCOIN} has connection ID: ${kucoin.connection}`);
                            setInterval(() => {kucoin.wsClient.send(`{
                                    "id": "${kucoin.connection}",
                                    "type": "ping"
                                    }`)}, 5000);
                        }
                        //console.log(`${KUCOIN} has received subject: ${e.data}`);
                        return;
                    }
                  
                    let priceElement = 'null';
                    switch (kucoinData.topic) {
                        case "/market/ticker:ZEC-USDT":
                            priceElement = kucoin.zec_usdt;
                            break;
                        case "/market/ticker:ZEC-BTC":
                            priceElement = kucoin.zec_btc;
                            break;
                        case "/market/ticker:XMR-USDT":
                            priceElement = kucoin.xmr_usdt;
                            break;
                        case "/market/ticker:XMR-BTC":
                            priceElement = kucoin.xmr_btc;
                            break;
                        case "/market/ticker:BTC-USDT":
                            priceElement = kucoin.btc_usdt;
                            break;
                        case "/market/ticker:BTC-EUR":
                            priceElement = kucoin.btc_eur;
                            break;     
                        case "/market/ticker:ETH-USDT":
                            priceElement = kucoin.eth_usdt;
                            break;
                        case "/market/ticker:ETH-EUR":
                            priceElement = kucoin.eth_eur;
                            break;                                                                                                                      
                    }

                    let oldPrice = Number(priceElement.textContent);
                    let newPrice = Number(kucoinData.data.price);

                    priceElement.removeAttribute('class');
                    if (oldPrice > newPrice) {
                        priceElement.classList.add("text-color-red");
                    } else if(oldPrice < newPrice) {
                        priceElement.classList.add("text-color-green");
                    }
                    priceElement.innerHTML = newPrice;
                        
                    
                } catch (exception) {

                }
            }
        });
        kucoin.wsClient.addEventListener("error", (e) => {
            log(`${KUCOIN} has received error: ${e.data}`);
        });            
    }

    initKucoinWebsocket();