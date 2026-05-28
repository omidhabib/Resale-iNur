var isReactNative = window.ReactNativeWebView;

function onContextMenuListener() {
  console.log("JSINT WORKY contextmenu");
  console.log($(this).text());

  // when a selection is made, change the active prg. to the prg. that contains that selection
  // doesn't work on ios
  if (!isReactNative) {
    changeActiveParagraph($(this).closest("tr.row-Paragraph"));
  }

  var result = getSelectionTextAndItsLangCode().split("%%%"); // e.g. "TR%%%kuvvetiyle"
  if (isReactNative) {
    var eventObj = {
      "eventType": "WORD_SELECTED",
      "payload": {
        "langCode": result[0],
        "word": result[1],
      }
    };
    window.ReactNativeWebView.postMessage(JSON.stringify(eventObj));
  }

  window.androidInterface && window.androidInterface.receiveSelectedText(result[1], $(this).text(), result[0]);
}

function getSelectionTextAndItsLangCode() {
  return langLabel + "%%%" + window.getSelection().toString();
}


function scrollDownByPage() {
  window.scrollBy({ top: window.innerHeight - 30, left: 0, behavior: 'instant' });
}

function scrollUpByPage() {
  window.scrollBy({ top: -window.innerHeight + 30, left: 0, behavior: 'instant' });
}

function showBookmarkLabel(anchorId, label) {
  $("tr[name='" + anchorId + "']").before("<tr class='IgnorePrg bookmark'><td colspan='1'><center><button class='bookmarkButton'>" + label +
    "</button></center></td></tr>");
}

function hideBookmarkLabels() {
  $("tr.bookmark").remove();
}

function changeNightMode(enable) {
  if (enable == "true") {
    $('body').attr('class', 'gece');
  } else {
    $('body').attr('class', 'gunduz');
  }
}

function initPage(nightMode, anchorId) {
  //do whatever required on first load here

  console.log("initPage called!" + " nightMode: " + nightMode +
    " anchorId " + anchorId);

  changeNightMode(nightMode);

  //if page otherside is RTL, notify the css
  if (langLabel == "AR" || langLabel == "FA")
    $('#mergedTable').addClass('RTL');

  // scroll to the required place
  if (anchorId) {
    try {
      scrollToAnchor(anchorId, 1, function() {
        setTimeout(function() {
          if (isReactNative) {
            var eventObj = {
              "eventType": "INIT_PAGE_FINISHED",
            };
            window.ReactNativeWebView.postMessage(JSON.stringify(eventObj));
          }

          window.androidInterface && window.androidInterface.initPageFinished();
        }, 500);
      });
    } catch (err) {
      console.log("cannot init with anchorId= " + anchorId + " " + err.message);
      setTimeout(function() {

        if (isReactNative) {
          var eventObj = {
            "eventType": "INIT_PAGE_FINISHED",
          };
          window.ReactNativeWebView.postMessage(JSON.stringify(eventObj));
        }

        window.androidInterface && window.androidInterface.initPageFinished();
      }, 500);
    }
  } else {
    // if no first loading anchor defined just signal that loaded
    setTimeout(function() {

      if (isReactNative) {
        var eventObj = {
          "eventType": "INIT_PAGE_FINISHED",
        };
        window.ReactNativeWebView.postMessage(JSON.stringify(eventObj));
      }

      window.androidInterface && window.androidInterface.initPageFinished();
    }, 500);
  }

  $.data(window, 'initPageFinished', true); // exit from the state


}

function scrollToAnchor(anchorId, animationTime, callback) {
  scrollTo($("[name='" + anchorId + "']:visible").first(), animationTime, callback);
}

function scrollTo(element, animationTime, callback) {
  // if user has already scrolled to bottom, manually changeActivePrg
  // for triggering highlighting, setting current prg etc.
  if ($(window).scrollTop() + window.innerHeight > $(document).height() - 50 - 150) { // extra 150 is for marginBottom of mergedTable
    console.log("reached the bottom!!");
    changeActiveParagraph(element);
    callback();
    return;
  }

  $('body, html').animate({
      scrollTop: element.offset().top - 15
    },
    animationTime,
    function() {
      if (callback)
        callback();
      //            $.data(window, 'animationTimer',
      //                setTimeout(function () {
      //
      //                }, 500));
    });
}



function setCurrentPrgAndPage(newPrg) {
  // COPY THE currentPrg TO prevPrg BEFORE CHANGING THE currentPrg
  if ($(window).data('currentPrg') !== undefined)
    $(window).data('prevPrg', $(window).data('currentPrg'));

  // MANUALLY SET THE CURRENT PRG (e.g. the prg item clicked by user)
  if (newPrg) {
    var currentPrgElt = newPrg;
    $(window).data('currentPrg', currentPrgElt.attr('name'));
  }
  // OTHERWISE, SET AUTOMATICALLY THE TOP PRG AS THE NEW CURRENT PRG
  else {
    var currentPrgElt = getElementByTopOffset("tr.row-Paragraph", $(window).scrollTop());

    $(window).data('currentPrg', currentPrgElt.attr('name'));
  }

  //    var currentPage = getPrevElementByTopOffset(".pageNumber", $(window).scrollTop());
  var currentPage = getPrevElementByTopOffset(".pageNumber", currentPrgElt.offset().top);

  $(window).data("currentPage", currentPage.attr("name"));
}



function changeActiveParagraph(elt, callback) {
  setCurrentPrgAndPage(elt); // give the closest paragraph to be set as currentPrg
  //    highlightParagraph(elt.attr("name"));
  if (!$(window).data('debugMode'))
    window.androidInterface && window.androidInterface.activePrgChanged($(window).data('currentPrg'),
      $(window).data('prevPrg'),
      $(window).data('currentPage'));


}

function onScrollListener() {

  setCurrentPrgAndPage();

  var currentPrgElt = $("tr[name='" + $(window).data('currentPrg') + "']");
  var currentPageElt = $("[name='" + $(window).data('currentPage') + "']:visible").first();

  var activeParagraphDistanceToWindow = currentPrgElt.offset().top - $(window).scrollTop();

  console.log("onScrollListener() " +
    "\n" + "prevPrgId = " + $(window).data('prevPrg') +
    "\n" + "currentPrg = " + $(window).data('currentPrg') +
    "\n" + "activeParagraphDistanceToWindow = " + activeParagraphDistanceToWindow +
    "\n" + "currentPage = " + $(window).data('currentPage') +
    " = " + currentPrgElt.offset().top + " - " + $(window).scrollTop() +
    " (currentPrgElt.offset().top - $(window).scrollTop())");


  //    highlightParagraph(currentPrgElt.attr("name"));

  if (!$(window).data('debugMode')) {
    if (isReactNative) {
      var eventObj = {
        "eventType": "SCROLL_FINISHED",
        "payload": {
          "currentPrg": $(window).data('currentPrg'),
          "prevPrg": $(window).data("prevPrg"),
          "activeParagraphDistanceToWindow": activeParagraphDistanceToWindow,
          "currentPage": $(window).data('currentPage'),

          // distance between scroll bar and top position
          "topReached": $(window).scrollTop() < 50,
          "bottomReached": $(window).scrollTop() + window.innerHeight > $(document).height() - 50 - 150
        }
      };
      window.ReactNativeWebView.postMessage(JSON.stringify(eventObj));
    }
    window.androidInterface && window.androidInterface.scrollFinished($(window).data('currentPrg'),
      $(window).data('prevPrg'), activeParagraphDistanceToWindow,
      $(window).data('currentPage'));
  }

}

// first Paragraf-1 elt in current scroll
function getElementByTopOffset(selector, offsetTop) {
  var paragraphTooTall = $(selector).not(".IgnorePrg").filter(function(index, elem) {
    //       return $(elem).offset().top <= offsetTop && $(elem).offset().top + $(elem).height() >= offsetTop + window.innerHeight / 2;

    // instead of $(elem).height , assume that height is the vertical distance between the element and the first next element with the same selector
    // because paragraf-1 elems. are followed by paragraf-2 elems., height does not give us the real distance until the next paragraf-1
    try {
      return $(elem).offset().top <= offsetTop && $(elem).nextAll(selector + ":first").offset().top >= offsetTop + window.innerHeight / 2;
    } catch (error) {
      // console.log(error);
      // console.log($(elem).text());
      // console.log($(elem).nextAll(selector + ":first").text());

      console.log("Exception: paragraphTooTall is the last one in the page!");
      if ($(elem).nextAll(selector + ":first").length == 0) {
        // it means we are at the lasl elt. in the section with this selector
        return true;
      }
    }
  });
  if (paragraphTooTall.length > 0)
    return paragraphTooTall.first();
  else {
    return $(selector).not(".IgnorePrg").filter(function(index, elem) {
      return $(elem).offset().top >= offsetTop;
    }).first();
  }
}


// get prev pageAralik elt in current scroll
function getPrevElementByTopOffset(selector, offsetTop) {
  return $(selector).filter(function(index, elem) {
    return $(elem).offset().top <= offsetTop;
  }).last();
}

function highlightParagraph(paragraphId) {
  console.log("highlightParagraph(paragraphId) = " + paragraphId);
  var parentRow = $("tr[name='" + paragraphId + "']");
  $("tr").removeClass("highlighted");
  parentRow.addClass("highlighted");
  //prg.nextUntil(prg.nextAll(".Paragraf-1:first"), ".Paragraf-2").addClass("highlighted");
}


$(window).on("load", function() {


  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  $(window).data('debugMode', false);
  $.data(window, 'initPageFinished', false);

  //  FOR BROWSER TESTING
  //    $(window).data('debugMode', true);
  //    $.data(window, 'initPageFinished', true);


  //    send the anchor id of the last prg of section to android client
  if (!$(window).data('debugMode')) {
    window.androidInterface && window.androidInterface.receiveLastPrgOfSection($("tr.row-Paragraph").not(".IgnorePrg").last().attr("name"));

    if (isReactNative) {
      var eventObj = {
        "eventType": "RECEIVE_LAST_PARAGRAPH",
        "payload": {
          "anchorId": $("tr.row-Paragraph").not(".IgnorePrg").last().attr("name")
        }
      };
      window.ReactNativeWebView.postMessage(JSON.stringify(eventObj));
    }
    //send all id's of all prg's which is right after a fihrist item
    var fihristPrgMapping = $("a[name^='fihrist']").map(function() {
      return $(this).attr("name") + ":::" + $(this).closest("tr").nextAll("tr.row-Paragraph:first").attr("name");
    });
    window.androidInterface && window.androidInterface.receiveFihristPrgMapping(fihristPrgMapping);

    if (isReactNative) {
      var eventObj = {
        "eventType": "RECEIVE_FIHRIST_MAPPING",
        "payload": {
          "fihristPrgMapping": fihristPrgMapping
        }
      };
      window.ReactNativeWebView.postMessage(JSON.stringify(eventObj));
    }

  }


  //DETECT SCROLL STOPPING
  $(window).scroll(function() {
    clearTimeout($.data(this, 'scrollTimer'));
    $.data(this, 'scrollTimer', setTimeout(function() {
      if ($.data(window, 'initPageFinished')) {
        // disable scrolling callbacks on first load
        onScrollListener();
      } else {
        // console.log("JSINT initPage CANNOT INVOKE ONSCROLLLISTENER");
        //                onScrollListener();
      }
    }, 100));
  });

  // catch the "TAP" event
  $('p.Paragraf').not(".IgnorePrg")
    .on('click', function() {
      $(this).data('moved', '0');
      if ($(this).data('moved') == 0) {

        //                $('body').animate({ scrollTop: $(this).offset().top - 50}, 500,
        //                    function() { });
        //                scrollTo($(this).closest("tr"), 500);

        changeActiveParagraph($(this).closest("tr.row-Paragraph"));


      }
    });

  // for lugat popup
  $(".Paragraf").on("contextmenu", onContextMenuListener);

  // for meal popup
  // $('p[data-meal]').on('click', function() {
  //   var overlay = $('<div class="overlay"></div>');
  //   var popup = $(`<div class="mealPopup"><p class="Paragraf">${$(this).attr("data-meal")}</p></div>`);
  //   $('body').append(overlay, popup);
  //   overlay.add(popup).fadeIn(0);
  //   $('.overlay').on('click', function() {
  //     overlay.add(popup).fadeOut(0, function() {
  //       // Remove the overlay and popup from the DOM after fading out
  //       overlay.add(popup).remove();
  //     });
  //   });
  // });

  if (isReactNative) {
    // Timer for long touch detection
    var timerLongTouch;
    // Long touch flag for preventing "normal touch event" trigger when long touch ends
    var longTouch = false;

    $(".Paragraf-1, .Paragraf-2, .Alt-Başlık")
      .on("touchstart", function(event) {
        // console.log("şş11");

        // Prevent default behavior
        // event.preventDefault();

        // console.log("şş12");

        // Test that the touch is correctly detected
        // alert("touchstart event");
        // Timer for long touch detection
        timerLongTouch = setTimeout(function() {
          // console.log("şş13");

          // Flag for preventing "normal touch event" trigger when touch ends. 
          longTouch = true;

          onContextMenuListener();

          // Test long touch detection (remove previous alert to test it correctly)
          // alert("long mousedown");
        }, 750);
      })
      .on("touchmove", function(event) {
        // console.log("şş21");

        // Prevent default behavior
        // event.preventDefault();
        // console.log("şş22");

        // If timerLongTouch is still running, then this is not a long touch 
        // (there is a move) so stop the timer
        clearTimeout(timerLongTouch);
        // console.log("şş23");

        if (longTouch) {
          longTouch = false;
          // console.log("şş24");
          // Do here stuff linked to longTouch move
        } else {
          // console.log("şş25");
          // Do here stuff linked to "normal" touch move
        }
      })
      .on("touchend", function(event) {
        // console.log("şş31");

        // Prevent default behavior
        // event.preventDefault();

        // console.log("şş32");

        // If timerLongTouch is still running, then this is not a long touch
        // so stop the timer
        clearTimeout(timerLongTouch);

        // console.log("şş33");

        if (longTouch) {
          longTouch = false;
          // console.log("şş34");

          // onContextMenuListener();
          // Do here stuff linked to long touch end 
          // (if different from stuff done on long touch detection)
        } else {
          // console.log("şş35");

          // Do here stuff linked to "normal" touch move
        }
      });
  }

});