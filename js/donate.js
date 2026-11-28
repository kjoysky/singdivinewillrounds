/* Sing Divine Will Rounds - music ministry gift page (PayPal, card or PayPal) with an optional note */
(function(){
  function $(id){return document.getElementById(id);}
  var amount=25;
  function money(n){return '$'+n.toFixed(2);}
  function other(){var v=parseFloat(($('d-other').value||'').replace(/[$,\s]/g,''));return isFinite(v)?Math.round(v*100)/100:0;}
  function gift(){var o=other();return $('d-other').value.trim()?o:amount;}
  function problem(){var g=gift();if(g<1)return 'Please choose an amount of at least $1.';if(g>5000)return 'For gifts over $5,000, please email kjoysky31@gmail.com.';return '';}
  function refresh(){
    var g=gift(),m=problem();
    $('d-total').textContent='Your gift: '+(g>=1?money(g):'$0.00');
    $('d-msg').textContent=m||'Choose how you would like to give:';
    $('d-buttons').classList.toggle('off',!!m);
    $('d-count').textContent=$('d-note').value.length;
  }
  document.querySelectorAll('.amt').forEach(function(b){b.addEventListener('click',function(){
    document.querySelectorAll('.amt').forEach(function(x){x.classList.remove('on');});
    b.classList.add('on');amount=+b.dataset.v;$('d-other').value='';refresh();});});
  $('d-other').addEventListener('input',function(){if(this.value.trim())document.querySelectorAll('.amt').forEach(function(x){x.classList.remove('on');});refresh();});
  $('d-note').addEventListener('input',refresh);
  refresh();

  /* The note is split into two 125-letter parts (PayPal allows 127 per field):
     part 1 = item description, part 2 = invoice/custom field. Both show in the PayPal transaction details. */
  function order(){
    var g=gift().toFixed(2), note=$('d-note').value.replace(/\s+/g,' ').trim();
    var a=note.slice(0,125), b=note.slice(125,250);
    var item={name:'Gift - Sing Divine Will Rounds Music Ministry',quantity:'1',category:'DONATION',unit_amount:{currency_code:'USD',value:g}};
    item.description=a?('Note: '+a).slice(0,127):'No note';
    var pu={description:'Gift for the Sing Divine Will Rounds music ministry',items:[item],
      amount:{currency_code:'USD',value:g,breakdown:{item_total:{currency_code:'USD',value:g}}}};
    if(b)pu.custom_id=('Note cont: '+b).slice(0,127);
    return {purchase_units:[pu],application_context:{brand_name:'Sing Divine Will Rounds',shipping_preference:'NO_SHIPPING',user_action:'PAY_NOW'}};
  }
  function pop(html){var o=document.createElement('div');o.className='thanks-pop';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.innerHTML='<div class="thanks-card">'+html+'</div>';document.body.appendChild(o);return o;}
  function opts(src){return {
    fundingSource:src,
    style:{layout:'vertical',shape:'pill',height:52,label:'pay'},
    onClick:function(d,actions){var m=problem();if(m){$('d-msg').textContent=m;return actions.reject();}return actions.resolve();},
    createOrder:function(d,actions){return actions.order.create(order());},
    onApprove:function(d,actions){
      var wait=pop('<div class="tp-spin"></div><h3>Processing your gift&hellip;</h3><p>Please wait a moment.</p>');
      return actions.order.capture().then(function(r){
        wait.remove();
        var o=pop('<div class="tp-check">&#10003;</div><h3>Thank You!</h3><p><strong>Your gift of '+money(gift())+' was received.</strong></p><p>PayPal will email you a receipt. May God bless you!</p><p>&mdash; Kristina Joy</p><button type="button" class="btn btn-gold">OK</button>');
        o.querySelector('button').addEventListener('click',function(){o.remove();});
        o.querySelector('button').focus();
        $('d-note').value='';refresh();
      }).catch(function(e){wait.remove();console.error(e);$('d-msg').textContent='Sorry, the payment did not go through. Please try again, or email kjoysky31@gmail.com.';});},
    onError:function(e){console.error(e);$('d-msg').textContent='Sorry, something went wrong. Nothing was charged. Please try again, or email kjoysky31@gmail.com.';}
  };}
  function render(){
    if(!window.paypal){$('d-msg').textContent='The payment buttons did not load. Please refresh the page.';return;}
    [paypal.FUNDING.CARD,paypal.FUNDING.PAYPAL].forEach(function(f){var b=paypal.Buttons(opts(f));if(b.isEligible())b.render('#d-buttons');});
  }
  var tries=0;
  function whenReady(){if(window.paypal||++tries>60){render();return;}setTimeout(whenReady,500);}
  if(document.readyState==='complete')whenReady();else window.addEventListener('load',whenReady);
})();
